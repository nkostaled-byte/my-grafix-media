#!/usr/bin/env node
/**
 * Monthly website analytics report generator + emailer.
 *
 * Usage:
 *   node scripts/monthly-report.mjs                # previous calendar month (SAST)
 *   node scripts/monthly-report.mjs --month=2026-12
 *   node scripts/monthly-report.mjs --no-email
 *
 * Data: Cloudflare Zone Analytics (GraphQL, via the local `cf` OAuth session).
 * Email: POST to mygrafix-dashboard-worker /api/report-email (Resend).
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fetchGa4Report } from "./ga4.mjs";

const TZ = "Africa/Johannesburg";
const DEFAULT_CONFIG = "C:/Users/Administrator/Documents/MyGrafixMedia/Report/report-config.json";
const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const m = arg.match(/^--([^=]+)(?:=(.*))?$/);
    return m ? [m[1], m[2] ?? true] : [arg, true];
  })
);

const configPath = args.config || process.env.MYGRAFIX_REPORT_CONFIG || DEFAULT_CONFIG;
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const outputDir = config.outputDir || path.dirname(configPath);
fs.mkdirSync(outputDir, { recursive: true });

// ---------- dates ----------
const isoDate = (d) => d.toISOString().slice(0, 10);
const todaySAST = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

function previousMonthKey(yyyyMm) {
  const [y, m] = yyyyMm.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}
function monthBounds(yyyyMm) {
  const [y, m] = yyyyMm.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { start: `${yyyyMm}-01`, end: `${yyyyMm}-${String(last).padStart(2, "0")}`, lastDay: last, y, m };
}

const monthKey = String(args.month || previousMonthKey(todaySAST.slice(0, 7)));
if (!/^\d{4}-\d{2}$/.test(monthKey)) throw new Error(`Invalid --month value: ${monthKey}`);
const currentMonthPrefix = todaySAST.slice(0, 7);
const isFutureMonth = monthKey > currentMonthPrefix;
if (isFutureMonth) throw new Error(`Cannot report on a future month (${monthKey}).`);
const target = monthBounds(monthKey);
let reportEnd = target.end;
if (monthKey === currentMonthPrefix) {
  const y = new Date(`${todaySAST}T00:00:00Z`);
  y.setUTCDate(y.getUTCDate() - 1);
  reportEnd = isoDate(y);
  if (reportEnd < target.start) throw new Error(`No complete days yet in ${monthKey}.`);
}
const prevKey = previousMonthKey(monthKey);
const prevBounds = monthBounds(prevKey);

const monthLabel = new Intl.DateTimeFormat("en-ZA", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
}).format(new Date(`${target.start}T00:00:00Z`));
const monthName = new Intl.DateTimeFormat("en-ZA", {
  timeZone: "UTC",
  month: "long",
}).format(new Date(`${target.start}T00:00:00Z`));
const prevMonthShort = new Intl.DateTimeFormat("en-ZA", {
  timeZone: "UTC",
  month: "short",
}).format(new Date(`${prevBounds.start}T00:00:00Z`));

function fmtDayMonth(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  const day = d.getUTCDate();
  const mon = new Intl.DateTimeFormat("en-ZA", { timeZone: "UTC", month: "long" }).format(d);
  return `${day} ${mon}`;
}
function fmtLongDate(iso) {
  return new Intl.DateTimeFormat("en-ZA", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00Z`));
}
function rangeLabel(start, end) {
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  const sameMonth = s.getUTCFullYear() === e.getUTCFullYear() && s.getUTCMonth() === e.getUTCMonth();
  if (sameMonth) return `${s.getUTCDate()}–${e.getUTCDate()} ${fmtDayMonth(end).replace(/^\d+ /, "")} ${e.getUTCFullYear()}`;
  return `${fmtDayMonth(start)} – ${fmtDayMonth(end)} ${e.getUTCFullYear()}`;
}

// ---------- cloudflare ----------
function refreshCfAuth() {
  const candidates = process.platform === "win32"
    ? [["cf", ["auth", "whoami"], true], [`${process.env.APPDATA}\\npm\\cf.cmd`, ["auth", "whoami"], false]]
    : [["cf", ["auth", "whoami"], false]];
  for (const [cmd, cmdArgs, shell] of candidates) {
    const res = spawnSync(cmd, cmdArgs, { shell, encoding: "utf8", timeout: 60000 });
    if (res.status === 0 && /"authenticated"\s*:\s*true/.test(res.stdout || "")) return;
  }
  throw new Error("Cloudflare CLI is not authenticated. Run `cf auth login` and try again.");
}
function cfConfigPath() {
  const base = process.platform === "win32" ? process.env.APPDATA : path.join(os.homedir(), ".config");
  const candidates = [
    path.join(base, "xdg.config", "cloudflare", "config", "default.json"),
    path.join(base, "cloudflare", "config", "default.json"),
  ];
  for (const p of candidates) if (fs.existsSync(p)) return p;
  throw new Error("Cloudflare OAuth config not found.");
}
async function gql(query, tokenOverride) {
  const token = tokenOverride || JSON.parse(fs.readFileSync(cfConfigPath(), "utf8")).oauth_token;
  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) {
    const err = new Error(`Cloudflare GraphQL failed: ${JSON.stringify(body.errors || body)}`);
    err.status = res.status;
    throw err;
  }
  return body.data;
}
async function gqlWithRefresh(query) {
  refreshCfAuth();
  try {
    return await gql(query);
  } catch (err) {
    if (err.status !== 401 && err.status !== 403) throw err;
    refreshCfAuth();
    return await gql(query);
  }
}

const zoneId = config.zoneId;
const dailyData = await gqlWithRefresh(`query {
  viewer { zones(filter: {zoneTag: "${zoneId}"}) {
    httpRequests1dGroups(limit: 400, filter: {date_geq: "${prevBounds.start}", date_leq: "${reportEnd}"}, orderBy: [date_ASC]) {
      dimensions { date }
      sum { requests pageViews bytes cachedRequests cachedBytes threats encryptedRequests encryptedBytes }
      uniq { uniques }
    }
  } }
}`);
const allDaily = dailyData.viewer.zones[0].httpRequests1dGroups || [];
const currentRows = allDaily.filter((r) => r.dimensions.date >= target.start && r.dimensions.date <= reportEnd);
if (!currentRows.length) throw new Error(`No Cloudflare analytics data returned for ${monthLabel}.`);
const prevRows = allDaily.filter((r) => r.dimensions.date >= prevBounds.start && r.dimensions.date <= prevBounds.end);
const firstDate = currentRows[0].dimensions.date;
const lastDate = currentRows[currentRows.length - 1].dimensions.date;
const periodLabel = rangeLabel(firstDate, lastDate);
const isFullMonth = firstDate === target.start && lastDate === target.end;
const footerPeriod = isFullMonth ? monthLabel : periodLabel;
const nextDayIso = (iso) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return isoDate(d);
};
const fromTs = `${firstDate}T00:00:00Z`;
const toTs = `${nextDayIso(lastDate)}T00:00:00Z`;
// Cloudflare only retains adaptive (sampled) datasets for ~31 days.
const retentionStartTs = `${new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)}T00:00:00Z`;
const adaptiveFromTs = retentionStartTs > fromTs ? retentionStartTs : fromTs;
const adaptiveClamped = adaptiveFromTs !== fromTs;

const adaptiveQuery = (dimensions, limit = 50) => `query {
  viewer { zones(filter: {zoneTag: "${zoneId}"}) {
    httpRequestsAdaptiveGroups(limit: ${limit}, filter: {datetime_geq: "${adaptiveFromTs}", datetime_leq: "${toTs}"}, orderBy: [count_DESC]) {
      count
      sum { edgeResponseBytes }
      dimensions { ${dimensions} }
    }
  } }
}`;
const adaptiveSpecs = {
  pathsAll: ["clientRequestPath", 1000],
  pathStatus: ["clientRequestPath edgeResponseStatus", 1000],
  statuses: ["edgeResponseStatus", 30],
  countries: ["clientCountryName", 40],
  browsers: ["userAgentBrowser", 30],
  devices: ["clientDeviceType", 20],
  os: ["userAgentOS", 20],
  cache: ["cacheStatus", 20],
};
const adaptiveResults = await Promise.allSettled(
  Object.values(adaptiveSpecs).map(([dims, limit]) => gqlWithRefresh(adaptiveQuery(dims, limit)))
);
const adaptive = {};
Object.keys(adaptiveSpecs).forEach((key, i) => {
  const r = adaptiveResults[i];
  const rows = r.status === "fulfilled" ? r.value.viewer.zones[0].httpRequestsAdaptiveGroups || [] : [];
  if (r.status === "rejected") console.warn(`Warning: ${key} breakdown failed: ${r.reason?.message || r.reason}`);
  adaptive[key] = rows;
});

// ---------- helpers ----------
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const pct = (n, d, digits = 1) => (d ? ((Number(n) / Number(d)) * 100).toFixed(digits) : (0).toFixed(digits));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mb = (bytes, digits = 1) => (Number(bytes) / 1e6).toFixed(digits);
const sumField = (rows, pick) => rows.reduce((s, r) => s + Number(pick(r) || 0), 0);
const dimName = (row) => Object.values(row.dimensions || {})[0];
const dimTable = (rows) => rows.map((r) => ({ name: String(dimName(r)), count: r.count, bytes: r.sum?.edgeResponseBytes || 0 }));

const totals = {
  requests: sumField(currentRows, (r) => r.sum.requests),
  pageViews: sumField(currentRows, (r) => r.sum.pageViews),
  dailyUniqueSum: sumField(currentRows, (r) => r.uniq.uniques),
  bytes: sumField(currentRows, (r) => r.sum.bytes),
  cachedRequests: sumField(currentRows, (r) => r.sum.cachedRequests),
  cachedBytes: sumField(currentRows, (r) => r.sum.cachedBytes),
  threats: sumField(currentRows, (r) => r.sum.threats),
  encryptedRequests: sumField(currentRows, (r) => r.sum.encryptedRequests),
};
totals.cachedPct = Number(pct(totals.cachedRequests, totals.requests));
totals.cachedBytesPct = Number(pct(totals.cachedBytes, totals.bytes));
totals.encryptedPct = Number(pct(totals.encryptedRequests, totals.requests));
totals.reqPerPage = totals.pageViews ? totals.requests / totals.pageViews : 0;
totals.gb = totals.bytes / 1e9;

const days = currentRows.length;
const currAvg = {
  req: totals.requests / days,
  pv: totals.pageViews / days,
  uniq: totals.dailyUniqueSum / days,
  mb: totals.bytes / days / 1e6,
};
const prevAvg = prevRows.length
  ? {
      req: sumField(prevRows, (r) => r.sum.requests) / prevRows.length,
      pv: sumField(prevRows, (r) => r.sum.pageViews) / prevRows.length,
      uniq: sumField(prevRows, (r) => r.uniq.uniques) / prevRows.length,
      mb: sumField(prevRows, (r) => r.sum.bytes) / prevRows.length / 1e6,
    }
  : null;
const deltaPct = (curr, prev) => (prev ? ((curr - prev) / prev) * 100 : null);
function deltaText(d) {
  if (d === null || d === undefined) return "No prior-month baseline";
  return `${d >= 0 ? "↑" : "↓"} ${Math.abs(d).toFixed(1)}% daily avg vs ${prevMonthShort}`;
}
const deltaClass = (d, positiveIsGood = false) => {
  if (d === null || d === undefined) return "";
  if (positiveIsGood) return d >= 0 ? "" : "down";
  return d < 0 ? "down" : "";
};
const dPv = deltaPct(currAvg.pv, prevAvg?.pv);
const dReq = deltaPct(currAvg.req, prevAvg?.req);
const dUniq = deltaPct(currAvg.uniq, prevAvg?.uniq);
const dBw = deltaPct(currAvg.mb, prevAvg?.mb);

// path classification
const isAsset = (p) => /^\/(_next\/|assets\/|brand\/|images\/|favicon|icon|apple-touch|robots\.txt|sitemap\.xml|llms\.txt|site\.webmanifest|manifest|registerSW\.js|og-image|cdn-cgi\/|\.well-known\/security)/.test(p);
const isBot = (p) => /(^\/wp-|xmlrpc|^\/\.env|\.env($|\.|\/)|\/\.env|^\/\.git|\/\.git|phpmyadmin|cgi-bin|^\/config|\.ya?ml|\.ini|\.toml|composer|vendor|phpunit|credentials|terraform|\.htaccess|\.htpasswd|docker|^\/user\/|^\/wd\/|cpanel|webdisk|^\/admin|install\.php|\/setup|\.sql|\.bak|\.log|\.txt$|\.zip|\.rar|\.tar|\.xml$|\.json$|\.lock$|\.old|\.save|\.s3cfg|DS_Store|desktop\.ini|Pipfile|\.vscode|\.idea|^\/e2e|__|shell|eval-stdin|phpinfo|test\.php|info\.php|\/jk$|actuator|server-status|boaform|HNAP|onvif|geoserver|solr|druid|jolokia|acme|\.aws|\.ssh|id_rsa|passwd|proc\/|etc\/|bin\/|usr\/|tmp\/|var\/|www\/|home\/|^\/\.boto|\/\.boto|^\/api\/|^\/backend|^\/plugin_static|^\/resources|^\/master|^\/stg|^\/public|^\/website|^\/portal|^\/app\/|\.php)/i.test(p);

const pathRows = dimTable(adaptive.pathsAll);
const totalPaths = sumField(pathRows, (x) => x.count);
const assetRows = pathRows.filter((x) => isAsset(x.name));
const botRows = pathRows.filter((x) => !isAsset(x.name) && isBot(x.name));
const contentRows = pathRows.filter((x) => !isAsset(x.name) && !isBot(x.name));
const assetReq = sumField(assetRows, (x) => x.count);
const botReq = sumField(botRows, (x) => x.count);
const contentReq = sumField(contentRows, (x) => x.count);
const pathsCoverage = totals.requests ? pct(totalPaths, totals.requests) : "0.0";
const botShare = totalPaths ? Number(pct(botReq, totalPaths)) : 0;
const assetShare = totalPaths ? Number(pct(assetReq, totalPaths)) : 0;
const contentShare = totalPaths ? Number(pct(contentReq, totalPaths)) : 0;

const statusByPath = {};
for (const r of adaptive.pathStatus) {
  const p = String(r.dimensions.clientRequestPath);
  const s = String(r.dimensions.edgeResponseStatus);
  (statusByPath[p] ||= {})[s] = ((statusByPath[p] || {})[s] || 0) + r.count;
}
const soft200Rows = botRows
  .map((x) => ({ p: x.name, c: statusByPath[x.name]?.["200"] || 0 }))
  .filter((x) => x.c > 0)
  .sort((a, b) => b.c - a.c);
const soft200Total = sumField(soft200Rows, (x) => x.c);
const soft200Sentence = soft200Total
  ? `The SPA fallback returned 200 HTML for scanner paths ${fmt(soft200Total)} times in the sample${soft200Rows[0] ? `, led by ${esc(soft200Rows[0].p)} (${fmt(soft200Rows[0].c)})` : ""}, so some scanner hits count as page views.`
  : "No soft-200 fallback responses to scanner paths were prominent in the sample.";

const botFamily = (p) => {
  if (/^\/wp-|xmlrpc/.test(p)) return "WordPress probes";
  if (/\.env($|\.|\/)/i.test(p)) return ".env credential scans";
  if (/^\/\.git|\/\.git/.test(p)) return ".git repository scans";
  if (/\.(ya?ml|ini|toml|old|save|bak|sql|lock|s3cfg)$|config|backup|Pipfile/i.test(p)) return "Config / backup files";
  if (/phpmyadmin|cgi-bin|admin|install|setup/i.test(p)) return "Admin & script probes";
  if (/\.php$/i.test(p)) return "PHP file probes";
  return "Other scanner paths";
};
const familyMap = {};
for (const x of botRows) familyMap[botFamily(x.name)] = (familyMap[botFamily(x.name)] || 0) + x.count;
const botFamilies = Object.entries(familyMap)
  .map(([name, count]) => ({ name, count, share: totalPaths ? Number(pct(count, totalPaths)) : 0 }))
  .sort((a, b) => b.count - a.count);
const topBotGroup = botFamilies[0] || { name: "Scanner probes", count: botReq };
const botTopPaths = [...botRows].sort((a, b) => b.count - a.count).slice(0, 3);

// content 200 views
const contentViewsMap = {};
for (const x of contentRows) {
  const key = x.name.length > 1 ? x.name.replace(/\/$/, "") : x.name;
  contentViewsMap[key] = (contentViewsMap[key] || 0) + (statusByPath[x.name]?.["200"] || 0);
}
const contentPages = Object.entries(contentViewsMap)
  .map(([p, views]) => ({ p, views }))
  .filter((x) => x.views > 0)
  .sort((a, b) => b.views - a.views);
const totalContentViews = sumField(contentPages, (x) => x.views);
const servicePaths = ["/services", "/brand-identity", "/business-automation", "/e-commerce", "/dashboards", "/pwa"];
const companyPaths = ["/about", "/contact", "/privacy", "/terms"];
const categoryDefs = [
  { key: "services", name: "Service pages", match: (p) => servicePaths.includes(p) || p.startsWith("/services/"), fill: "fill" },
  { key: "work", name: "Work & case studies", match: (p) => p === "/work" || p.startsWith("/work/"), fill: "plum" },
  { key: "home", name: "Homepage", match: (p) => p === "/", fill: "gold" },
  { key: "company", name: "Company pages", match: (p) => companyPaths.includes(p), fill: "gold" },
];
const categories = categoryDefs.map((def) => {
  const views = sumField(contentPages.filter((x) => def.match(x.p)), (x) => x.views);
  return { ...def, views, share: totalContentViews ? Number(pct(views, totalContentViews)) : 0 };
});
const usedViews = sumField(categories, (c) => c.views);
const otherCategory = {
  key: "other",
  name: "Other pages",
  fill: "soft",
  views: Math.max(0, totalContentViews - usedViews),
  share: totalContentViews ? Number(pct(Math.max(0, totalContentViews - usedViews), totalContentViews)) : 0,
};
const allCategories = [...categories, otherCategory].filter((c) => c.views > 0).sort((a, b) => b.views - a.views);
const topCategory = allCategories[0] || { name: "Content pages", views: 0, share: 0 };
const catByKey = Object.fromEntries(allCategories.map((c) => [c.key, c]));
const maxCatViews = Math.max(1, ...allCategories.map((c) => c.views));
const topContentPages = contentPages.slice(0, 10);
const topContentPageShare = contentPages.length ? pct(contentPages[0].views, totalContentViews) : "0.0";
const serviceShare = catByKey.services?.share ?? 0;
const workShare = catByKey.work?.share ?? 0;

// countries, browsers, devices, OS, cache, statuses
const countryRows = dimTable(adaptive.countries);
const countryTotal = sumField(countryRows, (x) => x.count);
const countryLookup = Object.fromEntries(countryRows.map((x) => [x.name, x]));
const regionNames = (() => {
  try { return new Intl.DisplayNames(["en"], { type: "region" }); } catch { return null; }
})();
const countryLabel = (code) => (code === "T1" ? "Tor network" : regionNames?.of(code) || code);
const homeCode = config.homeCountryCode || "ZA";
const homeCount = countryLookup[homeCode]?.count || 0;
const homeShare = countryTotal ? Number(pct(homeCount, countryTotal)) : 0;
const homeName = config.homeCountryName || countryLabel(homeCode);
let topCountries = [...countryRows].sort((a, b) => b.count - a.count).slice(0, 10);
if (homeCount && !topCountries.some((x) => x.name === homeCode)) {
  topCountries = [...topCountries.slice(0, 9), countryLookup[homeCode]];
}
const topCountryCount = sumField(topCountries, (x) => x.count);
const otherCountriesCount = Math.max(0, countryTotal - topCountryCount);
const maxCountry = Math.max(1, ...topCountries.map((x) => x.count), otherCountriesCount);
const countryBars = [
  ...topCountries.map((x) => ({ label: countryLabel(x.name), count: x.count, share: Number(pct(x.count, countryTotal)), fill: x.name === homeCode ? "gold" : x.count >= (topCountries[1]?.count || 0) * 0.75 ? "fill" : "soft" })),
  ...(otherCountriesCount > 0 ? [{ label: "Other countries", count: otherCountriesCount, share: Number(pct(otherCountriesCount, countryTotal)), fill: "grey" }] : []),
].map((x) => ({ ...x, width: (x.count / maxCountry) * 100 }));

const browserRows = dimTable(adaptive.browsers);
const browserTotal = sumField(browserRows, (x) => x.count) || totals.requests;
const browserMap = Object.fromEntries(browserRows.map((x) => [x.name, x.count]));
const browserGroups = [
  { name: "Unknown / unrecognised", count: browserMap.Unknown || 0 },
  { name: "Chrome (desktop + mobile)", count: (browserMap.Chrome || 0) + (browserMap.ChromeMobile || 0) },
  { name: "Firefox", count: browserMap.Firefox || 0 },
  { name: "Bots & tools (crawlers, curl)", count: (browserMap.AppleBot || 0) + (browserMap.GoogleBot || 0) + (browserMap.Curl || 0) + (browserMap.ChromeHeadless || 0) },
];
const knownBrowserSum = sumField(browserGroups, (x) => x.count);
browserGroups.push({ name: "Safari, Edge & other browsers", count: Math.max(0, browserTotal - knownBrowserSum) });
const maxBrowser = Math.max(1, ...browserGroups.map((x) => x.count));
const browserBars = browserGroups.map((x) => ({ label: x.name, count: x.count, share: Number(pct(x.count, browserTotal)), width: (x.count / maxBrowser) * 100 }));
const unknownBrowserShare = Number(pct(browserMap.Unknown || 0, browserTotal));

const deviceRows = dimTable(adaptive.devices).sort((a, b) => b.count - a.count);
const deviceTotal = sumField(deviceRows, (x) => x.count);
const deviceLabel = (n) => (n ? n[0].toUpperCase() + n.slice(1).toLowerCase() : n);
const maxDevice = Math.max(1, ...deviceRows.map((x) => x.count));
const deviceBars = deviceRows.map((x) => ({ label: deviceLabel(x.name), count: x.count, share: Number(pct(x.count, deviceTotal)), width: (x.count / maxDevice) * 100 }));
const desktopShare = Number(pct(deviceRows.find((x) => x.name.toLowerCase() === "desktop")?.count || 0, deviceTotal));
const mobileShare = Number(pct(deviceRows.find((x) => x.name.toLowerCase() === "mobile")?.count || 0, deviceTotal));
const osRows = dimTable(adaptive.os).sort((a, b) => b.count - a.count);
const osTotal = sumField(osRows, (x) => x.count);
const maxOs = Math.max(1, ...osRows.map((x) => x.count));
const osLabel = (n) => ({ MacOSX: "macOS", Unknown: "Unknown" }[n] || n);
const osBars = osRows.map((x) => ({ label: osLabel(x.name), count: x.count, share: Number(pct(x.count, osTotal)), width: (x.count / maxOs) * 100 }));
const unknownOsShare = Number(pct(osRows.find((x) => x.name === "Unknown")?.count || 0, osTotal));

const statusRowsAll = dimTable(adaptive.statuses)
  .map((x) => ({ code: String(x.name), count: x.count, share: Number(pct(x.count, sumField(adaptive.statuses.map((r) => ({ count: r.count })), (r) => r.count))) }))
  .sort((a, b) => b.count - a.count);
const statusTotal = sumField(statusRowsAll, (x) => x.count);
const statusShowOrder = ["200", "404", "301", "308", "403", "405", "499", "304"];
const statusRows = statusShowOrder
  .map((code) => statusRowsAll.find((x) => x.code === code))
  .filter(Boolean)
  .slice(0, 8)
  .map((x) => ({ ...x, share: Number(pct(x.count, statusTotal)) }));
const shownStatusCount = sumField(statusRows, (x) => x.count);
const otherStatuses = statusRowsAll.filter((x) => !statusRows.some((s) => s.code === x.code));
const otherStatusesCount = Math.max(0, statusTotal - shownStatusCount);
const maxStatus = Math.max(1, ...statusRows.map((x) => x.count));
const statusBars = statusRows.map((x) => ({
  ...x,
  width: (x.count / maxStatus) * 100,
  fill: x.code === "200" ? "" : ["405", "403"].includes(x.code) ? "warn" : ["301", "307", "308"].includes(x.code) ? "gold" : "grey",
}));
const statusByCode = Object.fromEntries(statusRowsAll.map((x) => [x.code, x]));
const status405Paths = [];
for (const [p, codes] of Object.entries(statusByPath)) {
  if (codes["405"]) status405Paths.push({ p, c: codes["405"] });
}
status405Paths.sort((a, b) => b.c - a.c);
const status405Top = status405Paths.slice(0, 3);
const status404Share = statusByCode["404"] ? pct(statusByCode["404"].count, statusTotal) : "0.0";

const cacheRows = dimTable(adaptive.cache).sort((a, b) => b.count - a.count);
const cacheTotal = sumField(cacheRows, (x) => x.count);
const cacheTop = cacheRows.slice(0, 4);
const maxCache = Math.max(1, ...cacheTop.map((x) => x.count));
const cacheLabel = (n) => ({ hit: "Cache hit", none: "None", miss: "Miss", dynamic: "Dynamic", bypass: "Bypass", revalidated: "Revalidated" }[n] || n);
const cacheBars = cacheTop.map((x, i) => ({
  label: cacheLabel(x.name),
  count: x.count,
  share: Number(pct(x.count, cacheTotal)),
  width: (x.count / maxCache) * 100,
  fill: i === 0 ? "" : ["dynamic"].includes(x.name) ? "gold" : "soft",
}));

const assetByBytes = [...assetRows].sort((a, b) => b.bytes - a.bytes);
const topAssets = assetByBytes.slice(0, 7);
const maxAssetBytes = Math.max(1, ...topAssets.map((x) => x.bytes));
const top12AssetBytes = sumField(assetByBytes.slice(0, 12), (x) => x.bytes);
const top12AssetShare = totals.bytes ? pct(top12AssetBytes, totals.bytes) : "0.0";
const assetBytesShare = totals.bytes ? pct(sumField(assetRows, (x) => x.bytes), totals.bytes) : "0.0";
const shortAsset = (p) => {
  const s = p.replace("/_next/static/", ".../").replace("/assets/", ".../");
  return s.length > 40 ? `${s.slice(0, 37)}…` : s;
};
const topAsset = assetByBytes[0];
const assetBars = topAssets.map((x) => ({
  label: shortAsset(x.name),
  value: `${mb(x.bytes)} MB · ${pct(x.bytes, totals.bytes)}%`,
  width: (x.bytes / maxAssetBytes) * 100,
  fill: x === topAssets[0] ? "" : "soft",
}));

// peaks & charts
const peakPvRow = [...currentRows].sort((a, b) => b.sum.pageViews - a.sum.pageViews)[0];
const peakReqRow = [...currentRows].sort((a, b) => b.sum.requests - a.sum.requests)[0];
const top2PvRows = [...currentRows].sort((a, b) => b.sum.pageViews - a.sum.pageViews).slice(0, 2).filter((r) => r.sum.pageViews > 0);
const top2PvDates = new Set(top2PvRows.map((r) => r.dimensions.date));
const top2PvSum = sumField(top2PvRows, (r) => r.sum.pageViews);
const top2PvShare = totals.pageViews ? pct(top2PvSum, totals.pageViews) : "0.0";
const top2ReqDates = new Set([...currentRows].sort((a, b) => b.sum.requests - a.sum.requests).slice(0, 2).map((r) => r.dimensions.date));
const maxPv = Math.max(1, ...currentRows.map((r) => r.sum.pageViews));
const maxReq = Math.max(1, ...currentRows.map((r) => r.sum.requests));
const pvBars = currentRows.map((r) => {
  const date = r.dimensions.date;
  const day = Number(date.slice(8));
  const peak = top2PvDates.has(date);
  const h = ((r.sum.pageViews / maxPv) * 100).toFixed(1);
  return `<div class="d${peak ? " peak" : ""}" title="${date}: ${fmt(r.sum.pageViews)} page views"><div class="bar" style="height:${h}%"></div>${peak ? `<span class="pv" style="bottom:calc(${h}% + 1mm)">${fmt(r.sum.pageViews)}</span>` : ""}</div>`;
}).join("\n");
const reqBars = currentRows.map((r) => {
  const date = r.dimensions.date;
  const peak = top2ReqDates.has(date);
  const h = ((r.sum.requests / maxReq) * 100).toFixed(1);
  return `<div class="d${peak ? " peak" : ""}" title="${date}: ${fmt(r.sum.requests)} requests"><div class="bar" style="height:${h}%"></div></div>`;
}).join("\n");
const dayLabels = currentRows.map((r) => `<span>${Number(r.dimensions.date.slice(8))}</span>`).join("");
const avgDay = (value) => Math.round(value).toLocaleString("en-US");

const peakDayLabel = fmtDayMonth(peakPvRow.dimensions.date);
const peakReqDayLabel = fmtDayMonth(peakReqRow.dimensions.date);

// ---------- content strings ----------
const brandName = config.brandName || "My Grafix Media";
const domain = config.domain || "mygrafixmedia.com";
const coverTitle = botShare >= 20
  ? `The traffic is real — but a lot of it is <span>not customers</span>.`
  : `${monthLabel} brought <span>steady attention</span> to the studio.`;
const coverSub = `Monthly traffic, quality, audience and technical performance for ${domain} — ${periodLabel}.`;

const headline2 = botShare >= 20
  ? `${monthName} brought real attention — and a lot of bot noise.`
  : `${monthName}: steady traffic and a clear content picture.`;
const lead2 = `In ${monthLabel}, ${domain} recorded ${fmt(totals.requests)} requests, ${fmt(totals.pageViews)} page views and ${totals.gb.toFixed(2)} GB transferred. Bot or scanner probes were ${pct(botReq, totalPaths)}% of sampled requests, and ${unknownBrowserShare.toFixed(1)}% of user agents were unrecognised. ${topCategory.name} took ${topCategory.share.toFixed(1)}% of sampled content views.`;
const insight1Title = botShare >= 20 ? "Bot noise dominates" : "Bot noise is material";
const insight1Text = `Scanner probes are ${pct(botReq, totalPaths)}% of sampled requests. ${topBotGroup.name} alone drew ${fmt(topBotGroup.count)} requests${botTopPaths[0] ? `, led by ${esc(botTopPaths[0].name)} (${fmt(botTopPaths[0].count)})` : ""}.`;
const homeCat = catByKey.home;
const workCat = catByKey.work;
const topCatShort = topCategory.name.replace(/ pages?$/i, "");
const insight2Title = topCatShort === "Homepage" ? "The homepage carries attention" : `${topCatShort} ${topCatShort.endsWith("s") ? "carry" : "carries"} attention`;
const insight2Text = topCategory.key === "home"
  ? `The homepage took ${fmt(topCategory.views)} of ${fmt(totalContentViews)} sampled content views (${topCategory.share.toFixed(1)}%).${workCat ? ` Work/case studies took ${fmt(workCat.views)} (${workCat.share.toFixed(1)}%)` : ""}.`
  : `${topCategory.name} took ${fmt(topCategory.views)} of ${fmt(totalContentViews)} sampled content views (${topCategory.share.toFixed(1)}%).${homeCat ? ` The homepage took ${fmt(homeCat.views)} (${homeCat.share.toFixed(1)}%)` : ""}${workCat ? ` and work/case studies ${fmt(workCat.views)} (${workCat.share.toFixed(1)}%)` : ""}.`;
const topCatVerb = topCategory.name.endsWith("s") ? "account" : "accounts";
const otherTopCatsText = allCategories
  .filter((c) => c.key !== topCategory.key)
  .slice(0, 2)
  .map((c) => `${c.name.toLowerCase()} (${fmt(c.views)} views, ${c.share.toFixed(1)}%)`)
  .join(" and ");
const insight3Title = top2PvRows.length >= 2 && Number(top2PvShare) >= 30 ? "Peaks carried the month" : "Traffic held a steady line";
const insight3Text = `Page views peaked on ${peakDayLabel} (${fmt(peakPvRow.sum.pageViews)}). Daily traffic averaged ${fmt(currAvg.pv)} page views; daily bandwidth ${dBw === null ? "has no prior-month baseline" : `${dBw >= 0 ? "rose" : "fell"} ${Math.abs(dBw).toFixed(1)}% vs ${prevMonthShort}`}.`;

const redirectCount = (statusByCode["301"]?.count || 0) + (statusByCode["307"]?.count || 0) + (statusByCode["308"]?.count || 0);
const redirectPct = statusTotal ? pct(redirectCount, statusTotal) : "0.0";
const recsHtml = `
  <div class="rec"><div class="n">1</div><div><h3>Block scanner paths at the edge</h3><p>Add WAF custom rules for /wp-*, /index.php, /.env*, /.git*, /config*, /phpmyadmin and /cgi-bin. They are ${pct(botReq, totalPaths)}% of sampled requests and almost entirely noise.</p></div></div>
  <div class="rec"><div class="n">2</div><div><h3>Keep error responses clean</h3><p>${fmt(statusByCode["404"]?.count || 0)} requests (${status404Share}%) returned 404 in the sample. Block probe paths at the edge so real broken links stand out${soft200Rows[0] ? `, and scope the fallback where ${esc(soft200Rows[0].p)} returns 200` : ""}.</p></div></div>
  <div class="rec"><div class="n">3</div><div><h3>Finish GA4 / GTM measurement</h3><p>GA4 is connected (property ${config.ga4PropertyId}). Define key events for contact-form submissions, Maya lead handoffs, WhatsApp/call clicks and work-page views; use the GA4 page for channels and engagement.</p></div></div>
  <div class="rec"><div class="n">4</div><div><h3>Cut image and JS transfer</h3><p>Assets are ${assetBytesShare}% of bytes.${topAsset ? ` ${esc(shortAsset(topAsset.name))} alone is ${mb(topAsset.bytes)} MB.` : ""} Right-size images, tune WebP/AVIF quality and audit the Next.js JS chunks.</p></div></div>
  <div class="rec"><div class="n">5</div><div><h3>Make URLs canonical</h3><p>${fmt(redirectCount)} requests (${redirectPct}%) are redirects. Pick one canonical URL form, align internal links and the sitemap, and remove extra hops.</p></div></div>
  <div class="rec"><div class="n">6</div><div><h3>Build on services and case studies</h3><p>Service pages are ${serviceShare.toFixed(1)}% of sampled content views and work/case studies ${workShare.toFixed(1)}%. Add outcome-led case studies and cross-link them from each service page.</p></div></div>`;

const soft200Note = soft200Total
  ? ` Scanner paths returned 200 HTML ${fmt(soft200Total)} times in the sample${soft200Rows[0] ? `, led by ${esc(soft200Rows[0].p)} (${fmt(soft200Rows[0].c)})` : ""}.`
  : "";
const statusNote = `Also ${fmt(otherStatusesCount)} requests across other codes${status405Top.length ? `; 405s cluster on ${status405Top.map((x) => `${esc(x.p)} (${fmt(x.c)})`).join(", ")}` : ""}.`;


// ---------- GA4 Data API ----------
let ga4 = { available: false, reason: "not-run" };
try {
  ga4 = await fetchGa4Report({ keyPath: config.ga4KeyPath, propertyId: config.ga4PropertyId, startDate: firstDate, endDate: lastDate });
} catch (error) {
  console.warn(`Warning: GA4 fetch failed: ${error?.message || error}`);
  ga4 = { available: false, reason: "error", error: String(error?.message || error) };
}
const ga4Ready = Boolean(ga4?.available);
const gt = ga4Ready ? ga4.totals : { activeUsers: 0, newUsers: 0, sessions: 0, pageViews: 0, engagementRate: 0, avgSessionDuration: 0, keyEvents: 0 };
const ga4PeriodNote = !ga4Ready
  ? `GA4 is connected (property ${esc(String(config.ga4PropertyId || "not configured"))}), but no sessions were recorded in ${esc(periodLabel)}.`
  : ga4.partial
    ? `GA4 data for this period starts ${esc(fmtDayMonth(ga4.dataStart))} - collection began partway through the period.`
    : "";
const ga4Headline = ga4Ready
  ? `${fmt(gt.activeUsers)} ${gt.activeUsers === 1 ? "user" : "users"} and ${fmt(gt.sessions)} ${gt.sessions === 1 ? "session" : "sessions"} from GA4.`
  : `GA4 is connected - no data for ${esc(monthLabel)} yet.`;
const topGa4Channel = ga4?.channels?.[0];
const ga4Lead = ga4Ready
  ? `GA4 recorded ${fmt(gt.activeUsers)} active ${gt.activeUsers === 1 ? "user" : "users"} and ${fmt(gt.sessions)} ${gt.sessions === 1 ? "session" : "sessions"} ${ga4.dataStart && ga4.dataEnd && ga4.dataStart === ga4.dataEnd ? `on ${esc(fmtDayMonth(ga4.dataStart))}` : `between ${esc(fmtDayMonth(ga4.dataStart || firstDate))} and ${esc(fmtDayMonth(ga4.dataEnd || lastDate))}`}, with a ${(gt.engagementRate * 100).toFixed(1)}% engagement rate, ${Math.round(gt.avgSessionDuration)}s average session duration and ${fmt(gt.keyEvents)} key events.${topGa4Channel ? ` ${esc(topGa4Channel.name)} was the largest channel (${fmt(topGa4Channel.sessions)} sessions).` : ""}`
  : (ga4?.reason === "not-configured" || ga4?.reason === "missing-key" ? "GA4 is not configured for this client yet; Cloudflare and the other sections continue as normal." : `GA4 returned no sessions for ${esc(periodLabel)}. The Google tag is live, so data will appear in the next full-month report.`);
const ga4Channels = (ga4?.channels || []).slice(0, 5);
const maxGa4Sessions = Math.max(1, ...ga4Channels.map((c) => c.sessions));
const ga4ChannelBars = ga4Channels.map((c, i) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(c.name)}</span><span class="val">${fmt(c.sessions)} ${c.sessions === 1 ? "session" : "sessions"} · ${pct(c.sessions, gt.sessions)}%</span></div><div class="track"><div class="fill ${i === 0 ? "" : "soft"}" style="width:${((c.sessions / maxGa4Sessions) * 100).toFixed(1)}%"></div></div></div>`).join("\n");
const ga4Pages = (ga4?.landingPages?.length ? ga4.landingPages : ga4?.pages || []).slice(0, 7);
const ga4PageRows = ga4Pages.map((p) => `<tr><td>${esc(p.path)}</td><td class="num">${fmt(p.sessions)}</td><td class="num">${fmt(p.users || p.activeUsers || 0)}</td><td class="num">${fmt(p.keyEvents)}</td></tr>`).join("\n");
const ga4Events = (ga4?.events || []).slice(0, 6);
const ga4EventRows = ga4Events.map((e) => `<tr><td>${esc(e.name)}</td><td class="num">${fmt(e.count)}</td><td class="num">${fmt(e.keyEvents)}</td></tr>`).join("\n");
const ga4Devices = (ga4?.devices || []).slice(0, 3);
const ga4DeviceBars = ga4Devices.map((d, i) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(d.name[0].toUpperCase() + d.name.slice(1))}</span><span class="val">${fmt(d.users)} ${d.users === 1 ? "user" : "users"}</span></div><div class="track"><div class="fill ${i === 0 ? "" : "soft"}" style="width:${(((d.sessions || d.users) / Math.max(1, ga4Devices[0].sessions || ga4Devices[0].users)) * 100).toFixed(1)}%"></div></div></div>`).join("\n");
const ga4Countries = (ga4?.countries || []).slice(0, 3);
const maxGa4Countries = Math.max(1, ...ga4Countries.map((c) => c.users));
const ga4CountryBars = ga4Countries.map((c) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(c.name)}</span><span class="val">${fmt(c.users)} ${c.users === 1 ? "user" : "users"}</span></div><div class="track"><div class="fill gold" style="width:${((c.users / maxGa4Countries) * 100).toFixed(1)}%"></div></div></div>`).join("\n");
const ga4KeyNote = gt.keyEvents > 0
  ? `${fmt(gt.keyEvents)} key events were recorded in GA4 this period. Keep refining event definitions and conversion values.`
  : "No key events were recorded in GA4 this period. Define conversions/key events in GA4 and GTM (contact form, enquiries, calls/WhatsApp clicks) so the next report can measure outcomes.";
const ga4EventsPanel = ga4EventRows
  ? `<table class="mini compact"><thead><tr><th>Event</th><th style="text-align:right">Count</th><th style="text-align:right">Key</th></tr></thead><tbody>${ga4EventRows}</tbody></table>`
  : `<p class="tiny">No GA4 events recorded for this period.</p>`;
const ga4PagesPanel = ga4PageRows
  ? `<table class="mini compact"><thead><tr><th>Landing page</th><th style="text-align:right">Sessions</th><th style="text-align:right">Users</th><th style="text-align:right">Key</th></tr></thead><tbody>${ga4PageRows}</tbody></table>`
  : `<p class="tiny">No GA4 landing-page data for this period.</p>`;
const ga4AudiencePanel = (ga4DeviceBars || ga4CountryBars)
  ? `${ga4DeviceBars ? `<div class="bars">${ga4DeviceBars}</div>` : ""}${ga4CountryBars ? `<div class="divider" style="margin:3mm 0"></div><div class="bars">${ga4CountryBars}</div>` : ""}`
  : `<p class="tiny">No GA4 device or country data for this period.</p>`;

// images embedded once
function fileDataUri(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return "";
  const mime = { ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" }[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  return `data:${mime};base64,${fs.readFileSync(filePath).toString("base64")}`;
}
const logoDataUri = fileDataUri(config.logoPath);
const coverLogoDataUri = fileDataUri(config.coverLogoPath || config.logoPath);
const markDataUri = fileDataUri(config.markPath);

// ---------- CSS ----------
const css = `
  @page { size: 210mm 297mm; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { background: #EFE9E0; color: var(--body); font-family: "Geist", "Segoe UI", Arial, sans-serif; font-size: 10.2pt; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  :root { --rose: #C2410C; --rose-dark: #9A3412; --rose-soft: #FFB27A; --plum: #111111; --plum-deep: #080808; --gold: #D96C0F; --gold-light: #FF9B4D; --forest: #1F7A4D; --ink: #111111; --body: #3A352F; --muted: #75695C; --line: #E2D9CC; --soft: #FBF8F3; --soft-2: #F5F0E8; --white: #ffffff; --amber: #C2410C; }
  .page { width: 210mm; height: 297mm; position: relative; overflow: hidden; background: var(--white); page-break-after: always; break-after: page; }
  .page:last-child { page-break-after: auto; break-after: auto; }
  @media screen { body { padding: 22px; } .page { margin: 0 auto 22px; box-shadow: 0 18px 45px rgba(47, 27, 46, .18); } }
  .inner { position: absolute; inset: 0; padding: 15mm 17mm 13mm; display: flex; flex-direction: column; }
  .runhead { display: flex; align-items: center; justify-content: space-between; padding-bottom: 3.2mm; border-bottom: 1px solid var(--line); margin-bottom: 5.5mm; }
  .runhead .brand { display: flex; align-items: center; gap: 2.6mm; }
  .runhead .brand img { display: block; width: 34mm; height: auto; border-radius: 0; }
  .runhead .brand span { display: none; }
  .runhead .section { font-size: 7.7pt; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); font-weight: 600; }
  .runhead .section b { color: var(--rose); font-weight: 700; }
  .runfoot { position: absolute; left: 17mm; right: 17mm; bottom: 6.5mm; display: flex; justify-content: space-between; align-items: center; font-size: 7.3pt; color: var(--muted); border-top: 1px solid var(--line); padding-top: 2.4mm; }
  .runfoot .pageno { font-weight: 700; color: var(--plum); letter-spacing: .05em; }
  .cover { background: radial-gradient(circle at 84% 78%, rgba(255, 122, 26, .26), transparent 36%), radial-gradient(circle at 10% 92%, rgba(255, 122, 26, .12), transparent 44%), linear-gradient(rgba(255,250,240,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,250,240,.045) 1px, transparent 1px), linear-gradient(145deg, #080808 0%, #111111 55%, #1b1510 100%); background-size: auto, auto, 12mm 12mm, 12mm 12mm, auto; color: #F5F0E8; }
  .cover .inner { padding: 15mm 17mm 13mm; }
  .cover .topbar { display: flex; justify-content: space-between; align-items: flex-start; }
  .cover .cover-logo { width: 47mm; height: auto; display: block; }
  .cover-mark { position: absolute; right: 17mm; top: 112mm; width: 55mm; height: 55mm; opacity: .96; filter: drop-shadow(0 18px 36px rgba(0,0,0,.45)); }
  .cover-mark img { width: 100%; height: 100%; display: block; }
  .cover .conf { font-size: 7.3pt; letter-spacing: .2em; text-transform: uppercase; color: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.25); border-radius: 20mm; padding: 1.7mm 3.5mm; }
  .cover .hl { margin-top: auto; margin-bottom: 4mm; max-width: 162mm; }
  .cover .eyebrow { display: inline-flex; align-items: center; gap: 2.5mm; font-size: 7.8pt; letter-spacing: .2em; text-transform: uppercase; color: var(--gold-light); font-weight: 700; margin-bottom: 4mm; }
  .cover .eyebrow::before { content: ""; width: 9mm; height: 1.4px; background: var(--gold-light); display: inline-block; }
  .cover h1 { font-family: "Geist", "Segoe UI", Arial, sans-serif; font-size: 29pt; line-height: 1.05; letter-spacing: -.035em; font-weight: 800; margin: 0 0 4mm; color: #F5F0E8; }
  .cover h1 span { color: #FF7A1A; }
  .cover .sub { font-size: 11.2pt; line-height: 1.55; color: rgba(255,255,255,.8); max-width: 138mm; font-weight: 300; margin: 0; }
  .cover .meta { display: flex; gap: 4.5mm; flex-wrap: wrap; margin: 7mm 0 7mm; }
  .cover .meta .pill { border: 1px solid rgba(255,255,255,.22); background: rgba(255,255,255,.07); border-radius: 2mm; padding: 2.3mm 3.8mm; font-size: 8.3pt; color: rgba(255,255,255,.9); }
  .cover .meta .pill b { display: block; font-size: 6.6pt; letter-spacing: .16em; text-transform: uppercase; color: rgba(255,255,255,.52); font-weight: 600; margin-bottom: .6mm; }
  .cover .snapshot { background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); border-radius: 3mm; padding: 4mm 5mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
  .cover .snapshot .item:not(:last-child) { border-right: 1px solid rgba(255,255,255,.15); padding-right: 4mm; }
  .cover .snapshot .num { font-size: 19pt; font-weight: 700; line-height: 1; color: #fff; letter-spacing: -.02em; }
  .cover .snapshot .lbl { font-size: 7.2pt; text-transform: uppercase; letter-spacing: .14em; color: rgba(255,255,255,.6); margin-top: 1.6mm; font-weight: 500; }
  .cover .bottomline { margin-top: 5.5mm; display: flex; justify-content: space-between; align-items: center; font-size: 7.6pt; color: rgba(255,255,255,.55); }
  .cover .bottomline b { color: rgba(255,255,255,.86); font-weight: 500; }
  .cover-index { position: absolute; right: 17mm; top: 44mm; width: 62mm; text-align: right; }
  .cover-index .ci-title { font-size: 6.7pt; letter-spacing: .18em; text-transform: uppercase; color: rgba(255,255,255,.42); font-weight: 600; padding-bottom: 2.4mm; border-bottom: 1px solid rgba(255,255,255,.16); margin-bottom: 2.4mm; }
  .cover-index .ci-row { display: flex; justify-content: flex-end; gap: 3mm; font-size: 8pt; color: rgba(255,255,255,.72); padding: 1.35mm 0; }
  .cover-index .ci-row span { color: var(--gold-light); font-size: 6.7pt; font-weight: 700; letter-spacing: .08em; padding-top: .6mm; }
  .kicker { font-size: 7.6pt; letter-spacing: .18em; text-transform: uppercase; color: var(--rose); font-weight: 700; margin: 0 0 2mm; }
  h2 { font-family: "Geist", "Segoe UI", Arial, sans-serif; font-size: 20pt; line-height: 1.12; letter-spacing: -.03em; margin: 0 0 2.8mm; color: var(--plum); font-weight: 700; }
  h3 { font-family: "Geist", "Segoe UI", Arial, sans-serif; font-size: 10.4pt; line-height: 1.2; margin: 0 0 1.5mm; color: var(--plum); font-weight: 700; }
  p { margin: 0 0 3mm; }
  .lead { font-size: 10.4pt; line-height: 1.55; color: var(--body); font-weight: 400; max-width: 172mm; }
  .tiny { font-size: 7pt; line-height: 1.42; color: var(--muted); }
  .note { border-left: 2px solid var(--gold); padding: 2mm 0 2mm 3.5mm; color: var(--muted); font-size: 7.9pt; line-height: 1.45; }
  .divider { height: 1px; background: var(--line); margin: 4mm 0; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3.2mm; margin: 4.5mm 0 4.5mm; }
  .kpi { border: 1px solid var(--line); border-radius: 2.5mm; padding: 3.8mm 3.8mm 3.2mm; background: linear-gradient(180deg, #fff 0%, #fdfaf7 100%); }
  .kpi .top { display: flex; align-items: center; gap: 2mm; font-size: 7pt; text-transform: uppercase; letter-spacing: .11em; color: var(--muted); font-weight: 600; min-height: 6.5mm; }
  .kpi .dot { width: 2.1mm; height: 2.1mm; border-radius: 50%; background: var(--gold); flex: none; }
  .kpi .num { font-size: 21.5pt; font-weight: 700; line-height: 1; letter-spacing: -.03em; color: var(--plum); margin: 2mm 0 1.2mm; }
  .kpi .num small { font-size: 9.5pt; font-weight: 500; color: var(--muted); letter-spacing: 0; }
  .delta { display: inline-flex; align-items: center; gap: 1mm; font-size: 7pt; font-weight: 600; color: var(--forest); margin-top: 1mm; }
  .delta.down { color: #9A3412; }
  .substats { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid var(--line); border-radius: 2.5mm; overflow: hidden; margin-bottom: 4.5mm; }
  .substats .s { padding: 2.8mm 3.8mm; border-right: 1px solid var(--line); background: var(--soft); }
  .substats .s:last-child { border-right: 0; }
  .substats .v { font-size: 11.8pt; font-weight: 700; color: var(--plum); line-height: 1.1; }
  .substats .l { font-size: 6.7pt; text-transform: uppercase; letter-spacing: .09em; color: var(--muted); margin-top: .8mm; font-weight: 600; }
  .insights { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.2mm; }
  .insight { border-radius: 2.5mm; padding: 3.8mm; background: var(--soft); border: 1px solid var(--line); position: relative; overflow: hidden; }
  .insight::after { content: ""; position: absolute; right: -10mm; top: -10mm; width: 27mm; height: 27mm; border-radius: 50%; background: rgba(255, 122, 26, .12); }
  .insight .n { font-size: 7.8pt; font-weight: 800; color: var(--rose); letter-spacing: .08em; margin-bottom: 1.8mm; }
  .insight h3 { font-size: 9.8pt; margin-bottom: 1.3mm; }
  .insight p { font-size: 7.9pt; line-height: 1.45; color: #5C534A; margin: 0; }
  .grid-2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 6mm; align-items: start; }
  .grid-2-wide { grid-template-columns: minmax(0, 1.18fr) minmax(0, .82fr); }
  .panel { border: 1px solid var(--line); border-radius: 2.5mm; padding: 4.2mm; background: #fff; min-width: 0; }
  .panel-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3.5mm; gap: 3mm; }
  .panel-head h3 { margin: 0; font-size: 10.2pt; }
  .panel-head .tag { font-size: 6.6pt; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); font-weight: 600; white-space: nowrap; }
  .daychart { display: flex; align-items: flex-end; gap: 1.1mm; height: 38mm; border-bottom: 1px solid var(--line); padding-top: 4mm; }
  .daychart .d { flex: 1; height: 100%; display: flex; align-items: flex-end; position: relative; }
  .daychart .d .bar { width: 100%; border-radius: .8mm .8mm 0 0; background: #E9DAC8; min-height: .8mm; }
  .daychart .d.hi .bar { background: var(--rose-soft); }
  .daychart .d.peak .bar { background: linear-gradient(180deg, var(--rose) 0%, var(--rose-dark) 100%); }
  .daychart .d .pv { position: absolute; left: 50%; transform: translateX(-50%); font-size: 5.8pt; font-weight: 700; color: var(--rose-dark); white-space: nowrap; }
  .daylabels { display: flex; gap: 1.1mm; margin-top: 1.5mm; }
  .daylabels span { flex: 1; text-align: center; font-size: 5.7pt; color: var(--muted); }
  .chart-legend { display: flex; gap: 4mm; align-items: center; font-size: 6.9pt; color: var(--muted); margin-top: 2.5mm; }
  .chart-legend i { display: inline-block; width: 2.4mm; height: 2.4mm; border-radius: .6mm; margin-right: 1.3mm; vertical-align: -.3mm; }
  .donut-wrap { display: flex; align-items: center; gap: 4.5mm; }
  .donut { width: 35mm; height: 35mm; border-radius: 50%; flex: none; position: relative; background: conic-gradient(var(--rose) 0 ${botShare}%, var(--gold) ${botShare}% ${botShare + contentShare}%, #D8CBBE ${botShare + contentShare}% 100%); }
  .donut::after { content: ""; position: absolute; inset: 7.1mm; border-radius: 50%; background: #fff; box-shadow: inset 0 0 0 1px var(--line); }
  .donut .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 1; }
  .donut .center .big { font-size: 14pt; font-weight: 700; color: var(--plum); line-height: 1; letter-spacing: -.02em; }
  .donut .center .cap { font-size: 5.4pt; text-transform: uppercase; letter-spacing: .09em; color: var(--muted); margin-top: .8mm; font-weight: 600; }
  .legend { width: 100%; }
  .legend .row { display: flex; align-items: center; gap: 1.8mm; padding: 1.1mm 0; font-size: 7.6pt; }
  .legend .sw { width: 2.5mm; height: 2.5mm; border-radius: .7mm; flex: none; }
  .legend .name { color: #3A352F; white-space: nowrap; }
  .legend .val { margin-left: auto; font-weight: 700; color: var(--plum); font-variant-numeric: tabular-nums; }
  .legend .pct { width: 10mm; text-align: right; color: var(--muted); font-size: 7.2pt; font-variant-numeric: tabular-nums; }
  .bars .bar-row { margin-bottom: 2.7mm; }
  .bars .bar-row:last-child { margin-bottom: 0; }
  .bars .bar-top { display: flex; justify-content: space-between; align-items: baseline; gap: 3mm; margin-bottom: 1.2mm; }
  .bars .bar-top .name { font-size: 8.1pt; color: #3A352F; font-weight: 500; overflow-wrap: anywhere; }
  .bars .bar-top .val { font-size: 8.1pt; font-weight: 700; color: var(--plum); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .bars .track { height: 3.9mm; border-radius: 10mm; background: #F5EFE6; overflow: hidden; }
  .bars .fill { height: 100%; border-radius: 10mm; background: linear-gradient(90deg, var(--rose) 0%, #FF7A1A 100%); }
  .bars .fill.gold { background: linear-gradient(90deg, #C2410C 0%, var(--gold) 100%); }
  .bars .fill.soft { background: linear-gradient(90deg, #F2C9A8 0%, #F8DFC7 100%); }
  .bars .fill.plum { background: linear-gradient(90deg, var(--plum) 0%, #333333 100%); }
  .bars .fill.grey { background: #D9CDBF; }
  table.mini { width: 100%; border-collapse: collapse; font-size: 8pt; }
  table.mini th { text-align: left; font-size: 6.6pt; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); font-weight: 700; padding: 0 0 2mm; border-bottom: 1px solid var(--line); white-space: nowrap; }
  table.mini td { padding: 2mm 0; border-bottom: 1px solid #F0E9DE; color: #3A352F; vertical-align: middle; }
  table.mini tr:last-child td { border-bottom: 0; }
  table.mini th:not(:first-child), table.mini td.num { padding-left: 2.2mm; }
  table.mini td:first-child { padding-right: 2mm; }
  table.mini td.num { text-align: right; font-weight: 700; color: var(--plum); font-variant-numeric: tabular-nums; white-space: nowrap; }
  table.mini td.good { color: var(--forest); }
  table.mini td.warn { color: #9A3412; }
  table.mini.compact td { padding: 1.55mm 0; font-size: 7.5pt; }
  table.mini.compact th { padding-bottom: 1.6mm; }
  table.mini.scan { table-layout: fixed; }
  table.mini.scan th:nth-child(1), table.mini.scan td:nth-child(1) { width: 46%; }
  table.mini.scan th:nth-child(2), table.mini.scan td:nth-child(2) { width: 29%; }
  table.mini.scan th:nth-child(3), table.mini.scan td:nth-child(3) { width: 25%; }
  .status-row { display: flex; align-items: center; gap: 3mm; margin-bottom: 2.4mm; }
  .status-row .code { width: 11mm; font-size: 8.2pt; font-weight: 700; color: var(--plum); }
  .status-row .track { flex: 1; height: 3.8mm; border-radius: 10mm; background: #F5EFE6; overflow: hidden; }
  .status-row .fill { height: 100%; border-radius: 10mm; background: linear-gradient(90deg, var(--rose), #FF7A1A); }
  .status-row .fill.warn { background: linear-gradient(90deg, #C2410C, #FF9B4D); }
  .status-row .fill.gold { background: linear-gradient(90deg, #C2410C, var(--gold)); }
  .status-row .fill.grey { background: #D9CDBF; }
  .status-row .count { width: 15mm; text-align: right; font-size: 8pt; font-weight: 700; color: var(--plum); font-variant-numeric: tabular-nums; }
  .status-row .share { width: 11mm; text-align: right; font-size: 7.2pt; color: var(--muted); }
  .metric-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.2mm; }
  .metric-strip .m { border: 1px solid var(--line); border-radius: 2.5mm; padding: 3.2mm 3.8mm; background: var(--soft); }
  .metric-strip .m .v { font-size: 13.2pt; font-weight: 700; color: var(--plum); line-height: 1; }
  .metric-strip .m .l { font-size: 6.6pt; text-transform: uppercase; letter-spacing: .09em; color: var(--muted); margin-top: 1.2mm; font-weight: 600; }
  .recs { display: grid; grid-template-columns: 1fr 1fr; gap: 3.6mm 5.5mm; }
  .rec { display: flex; gap: 3.3mm; padding: 3.5mm 3.8mm; border: 1px solid var(--line); border-radius: 2.5mm; background: #fff; }
  .rec .n { width: 7.2mm; height: 7.2mm; border-radius: 50%; background: var(--plum); color: var(--gold-light); font-size: 8.8pt; font-weight: 800; display: flex; align-items: center; justify-content: center; flex: none; }
  .rec h3 { font-size: 9.4pt; margin: 0 0 .9mm; }
  .rec p { font-size: 7.8pt; line-height: 1.45; color: #5C534A; margin: 0; }
  .callout { border-radius: 2.5mm; padding: 3.8mm 4.8mm; background: var(--plum); color: #fff; display: flex; gap: 4.5mm; align-items: center; }
  .callout .big { font-size: 19pt; font-weight: 800; color: #FF9B4D; line-height: 1; flex: none; letter-spacing: -.03em; font-family: "Geist", "Segoe UI", Arial, sans-serif; }
  .callout h3 { color: #fff; font-size: 9.8pt; margin: 0 0 .9mm; }
  .callout p { color: rgba(255,255,255,.75); font-size: 7.8pt; line-height: 1.45; margin: 0; }
  .source { margin-top: auto; border-top: 1px solid var(--line); padding-top: 2.8mm; font-size: 6.6pt; color: var(--muted); line-height: 1.48; }
  .source b { color: #5C534A; font-weight: 600; }
  .plan { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4.5mm; }
  .plan .step { border-top: 2px solid var(--gold); padding-top: 2.6mm; }
  .plan .week { font-size: 6.6pt; letter-spacing: .16em; text-transform: uppercase; color: var(--rose); font-weight: 700; margin-bottom: 1.2mm; }
  .plan h3 { font-size: 9.8pt; margin-bottom: 1.1mm; }
  .plan p { font-size: 7.8pt; line-height: 1.45; color: #5C534A; margin: 0; }
`;

// chart helpers that need config-dependent logo
const brandHead = (section) => `<div class="runhead"><div class="brand">${logoDataUri ? `<img src="${logoDataUri}" alt="${esc(brandName)}">` : ""}<span>${esc(brandName.toUpperCase())}</span></div><div class="section">${section}</div></div>`;
const foot = (n) => `<div class="runfoot"><span>${esc(brandName)} website analytics · ${esc(footerPeriod)}</span><span class="pageno">${String(n).padStart(2, "0")}</span></div>`;

// ---------- compose HTML ----------
const countryBarsHtml = countryBars.map((x) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(x.label)}</span><span class="val">${fmt(x.count)} · ${x.share.toFixed(1)}%</span></div><div class="track"><div class="fill ${x.fill}" style="width:${x.width.toFixed(1)}%"></div></div></div>`).join("\n");
const deviceBarsHtml = deviceBars.map((x, i) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(x.label)}</span><span class="val">${fmt(x.count)} · ${x.share.toFixed(1)}%</span></div><div class="track"><div class="fill ${i === 0 ? "" : "soft"}" style="width:${x.width.toFixed(1)}%"></div></div></div>`).join("\n");
const osBarsHtml = osBars.map((x) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(x.label)}</span><span class="val">${fmt(x.count)} · ${x.share.toFixed(1)}%</span></div><div class="track"><div class="fill ${x.label === "Unknown" ? "grey" : x.label === "Android" || x.label === "iOS" ? "gold" : "soft"}" style="width:${x.width.toFixed(1)}%"></div></div></div>`).join("\n");
const browserBarsHtml = browserBars.map((x) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(x.label)}</span><span class="val">${fmt(x.count)} · ${x.share.toFixed(1)}%</span></div><div class="track"><div class="fill ${x.label.startsWith("Unknown") ? "grey" : x.label.startsWith("Chrome (desktop") ? "" : x.label.startsWith("Bots") ? "gold" : "soft"}" style="width:${x.width.toFixed(1)}%"></div></div></div>`).join("\n");
const botFamilyRows = botFamilies.slice(0, 7).map((x) => `<tr><td>${esc(x.name)}</td><td class="num">${fmt(x.count)}</td><td class="num">${x.share.toFixed(1)}%</td></tr>`).join("\n");
const categoryBarsHtml = allCategories.slice(0, 6).map((x) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(x.name)}</span><span class="val">${fmt(x.views)} · ${x.share.toFixed(1)}%</span></div><div class="track"><div class="fill ${x.fill}" style="width:${((x.views / maxCatViews) * 100).toFixed(1)}%"></div></div></div>`).join("\n");
const topContentRows = topContentPages.map((x) => `<tr><td>${esc(x.p)}</td><td class="num">${fmt(x.views)}</td><td class="num">${pct(x.views, totalContentViews)}%</td></tr>`).join("\n");
const statusBarsHtml = statusBars.map((x) => `<div class="status-row"><span class="code">${esc(x.code)}</span><div class="track"><div class="fill ${x.fill}" style="width:${x.width.toFixed(1)}%"></div></div><span class="count">${fmt(x.count)}</span><span class="share">${x.share.toFixed(1)}%</span></div>`).join("\n");
const assetBarsHtml = assetBars.map((x) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(x.label)}</span><span class="val">${x.value}</span></div><div class="track"><div class="fill ${x.fill}" style="width:${x.width.toFixed(1)}%"></div></div></div>`).join("\n");
const cacheBarsHtml = cacheBars.map((x) => `<div class="bar-row"><div class="bar-top"><span class="name">${esc(x.label)}</span><span class="val">${fmt(x.count)} · ${x.share.toFixed(1)}%</span></div><div class="track"><div class="fill ${x.fill}" style="width:${x.width.toFixed(1)}%"></div></div></div>`).join("\n");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${esc(brandName)} — Website Analytics Report — ${esc(monthLabel)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body>
<section class="page cover">
  <div class="inner">
    <div class="topbar">
      ${coverLogoDataUri ? `<img class="cover-logo" src="${coverLogoDataUri}" alt="${esc(brandName)}">` : ""}
      <div class="conf">Monthly report</div>
    </div>
    <div class="cover-index">
      <div class="ci-title">In this report</div>
      <div class="ci-row"><span>01</span> Executive summary</div>
      <div class="ci-row"><span>02</span> Traffic &amp; trend</div>
      <div class="ci-row"><span>03</span> Traffic quality</div>
      <div class="ci-row"><span>04</span> GA4 acquisition &amp; engagement</div>
      <div class="ci-row"><span>05</span> Audience &amp; devices</div>
      <div class="ci-row"><span>06</span> Content performance</div>
      <div class="ci-row"><span>07</span> Technical health</div>
      <div class="ci-row"><span>08</span> Recommendations</div>
    </div>
    ${markDataUri ? `<div class="cover-mark"><img src="${markDataUri}" alt=""></div>` : ""}
    <div class="hl">
      <div class="eyebrow">Website analytics · ${esc(monthLabel)}</div>
      <h1>${coverTitle}</h1>
      <p class="sub">${esc(coverSub)}</p>
      <div class="meta">
        <div class="pill"><b>Prepared for</b>${esc(brandName)}</div>
        <div class="pill"><b>Reporting period</b>${esc(periodLabel)}</div>
        <div class="pill"><b>Source</b>Cloudflare zone analytics</div>
      </div>
      <div class="snapshot">
        <div class="item"><div class="num">${fmt(totals.pageViews)}</div><div class="lbl">Page views</div></div>
        <div class="item"><div class="num">${fmt(totals.dailyUniqueSum)}</div><div class="lbl">Daily unique visitors*</div></div>
        <div class="item"><div class="num">${totals.gb.toFixed(2)} <small style="font-size:11pt;font-weight:500">GB</small></div><div class="lbl">Bandwidth</div></div>
      </div>
      <div class="bottomline"><span><b>${esc(domain)}</b> · ${esc(brandName)}</span><span>Confidential · For internal use</span></div>
    </div>
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>01</b> / Executive summary")}
    <p class="kicker">The short version</p>
    <h2>${esc(headline2)}</h2>
    <p class="lead">${esc(lead2)}</p>
    <div class="kpis">
      <div class="kpi"><div class="top"><span class="dot"></span>Page views</div><div class="num">${fmt(totals.pageViews)}</div><div class="delta ${deltaClass(dPv)}">${deltaText(dPv)}</div></div>
      <div class="kpi"><div class="top"><span class="dot"></span>Requests</div><div class="num">${fmt(totals.requests)}</div><div class="delta ${deltaClass(dReq)}">${deltaText(dReq)}</div></div>
      <div class="kpi"><div class="top"><span class="dot"></span>Unique visitors*</div><div class="num">${fmt(totals.dailyUniqueSum)}</div><div class="delta ${deltaClass(dUniq)}">${deltaText(dUniq)}</div></div>
      <div class="kpi"><div class="top"><span class="dot"></span>Bandwidth</div><div class="num">${totals.gb.toFixed(2)} <small>GB</small></div><div class="delta ${deltaClass(dBw, true)}">${deltaText(dBw)}</div></div>
    </div>
    <div class="substats">
      <div class="s"><div class="v">${totals.cachedPct.toFixed(1)}%</div><div class="l">Requests cached</div></div>
      <div class="s"><div class="v">${totals.encryptedPct.toFixed(1)}%</div><div class="l">Encrypted (HTTPS)</div></div>
      <div class="s"><div class="v">${totals.reqPerPage.toFixed(2)}</div><div class="l">Requests / page view</div></div>
      <div class="s"><div class="v">${pct(botReq, totalPaths)}%</div><div class="l">Bot / scanner requests</div></div>
    </div>
    <p class="kicker" style="margin-top:.5mm">What stands out</p>
    <div class="insights">
      <div class="insight"><div class="n">01</div><h3>${esc(insight1Title)}</h3><p>${esc(insight1Text)}</p></div>
      <div class="insight"><div class="n">02</div><h3>${esc(insight2Title)}</h3><p>${esc(insight2Text)}</p></div>
      <div class="insight"><div class="n">03</div><h3>${esc(insight3Title)}</h3><p>${esc(insight3Text)}</p></div>
    </div>
    <div class="callout" style="margin-top:6mm">
      <div class="big">→</div>
      <div><h3>Priority: separate people from probes, then measure real prospects.</h3><p>Use GA4 via the installed Google tag for contact form submissions, Maya lead handoffs, call/WhatsApp clicks and work-page views; block scanner paths at the edge and clean up status codes so dashboards reflect prospects, not bots.</p></div>
    </div>
    <div class="note" style="margin-top:3.5mm">* Unique visitors are the sum of daily unique visitors, not deduplicated across days. Breakdowns come from Cloudflare's sampled adaptive datasets; see page 9 for method and caveats.</div>
    ${foot(2)}
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>02</b> / Traffic &amp; trend")}
    <p class="kicker">The shape of the period</p>
    <h2>${top2PvRows.length >= 2 && Number(top2PvShare) >= 30 ? `Two peak days carried ${top2PvShare}% of ${esc(monthName)}'s page views.` : `${esc(monthLabel)} in ${days} days: ${fmt(totals.pageViews)} page views.`}</h2>
    <p class="lead" style="max-width:172mm">The site produced ${fmt(totals.pageViews)} page views over ${days} days.${top2PvRows.length >= 2 ? ` Two days — ${esc(fmtDayMonth(top2PvRows[0]?.dimensions.date || firstDate))} (${fmt(top2PvRows[0]?.sum.pageViews || 0)} page views) and ${esc(fmtDayMonth(top2PvRows[1]?.dimensions.date || lastDate))} (${fmt(top2PvRows[1]?.sum.pageViews || 0)}) — account for ${top2PvShare}% of all page views.` : ""} Daily traffic averaged ${fmt(currAvg.pv)} page views and ${fmt(currAvg.req)} requests. Daily bandwidth ${dBw === null ? "has no prior-month baseline" : `${dBw >= 0 ? "rose" : "fell"} ${Math.abs(dBw).toFixed(1)}% vs ${esc(prevMonthShort)}`}.</p>
    <div class="grid-2" style="margin-top:5mm; grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr)">
      <div class="panel">
        <div class="panel-head"><h3>Daily page views</h3><span class="tag">${esc(periodLabel)}</span></div>
        <div class="daychart">${pvBars}</div>
        <div class="daylabels">${dayLabels}</div>
        <div class="chart-legend"><span><i style="background:#E9DAC8"></i>Daily page views</span><span><i style="background:var(--rose)"></i>Peak days</span></div>
        <p class="tiny" style="margin:2.5mm 0 0">${isFullMonth ? "" : `Reporting period covers ${esc(periodLabel)}. `}Peaks can line up with scanner probing and automated traffic.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>${esc(monthName)} vs ${esc(prevMonthShort)}</h3><span class="tag">Daily average</span></div>
        <table class="mini">
          <thead><tr><th>Metric</th><th style="text-align:right">${esc(prevMonthShort)}</th><th style="text-align:right">${esc(monthName.slice(0, 3))}</th><th style="text-align:right">Change</th></tr></thead>
          <tbody>
            <tr><td>Page views</td><td class="num">${prevAvg ? fmt(prevAvg.pv) : "—"}</td><td class="num">${fmt(currAvg.pv)}</td><td class="num ${deltaClass(dPv)}">${dPv === null ? "—" : `${dPv >= 0 ? "+" : "−"}${Math.abs(dPv).toFixed(1)}%`}</td></tr>
            <tr><td>Requests</td><td class="num">${prevAvg ? fmt(prevAvg.req) : "—"}</td><td class="num">${fmt(currAvg.req)}</td><td class="num ${deltaClass(dReq)}">${dReq === null ? "—" : `${dReq >= 0 ? "+" : "−"}${Math.abs(dReq).toFixed(1)}%`}</td></tr>
            <tr><td>Daily uniques*</td><td class="num">${prevAvg ? fmt(prevAvg.uniq) : "—"}</td><td class="num">${fmt(currAvg.uniq)}</td><td class="num ${deltaClass(dUniq)}">${dUniq === null ? "—" : `${dUniq >= 0 ? "+" : "−"}${Math.abs(dUniq).toFixed(1)}%`}</td></tr>
            <tr><td>Bandwidth</td><td class="num">${prevAvg ? `${prevAvg.mb.toFixed(1)} MB` : "—"}</td><td class="num">${currAvg.mb.toFixed(1)} MB</td><td class="num ${deltaClass(dBw, true)}">${dBw === null ? "—" : `${dBw >= 0 ? "+" : "−"}${Math.abs(dBw).toFixed(1)}%`}</td></tr>
          </tbody>
        </table>
        <p class="tiny" style="margin:3mm 0 0">Comparison uses ${days} reporting days this period${prevRows.length ? ` and ${prevRows.length} days in ${esc(prevMonthShort)}` : ""}. ${prevRows.length ? "Averages normalise for unequal period lengths." : "No prior-month data was available."}</p>
      </div>
    </div>
    <div class="panel" style="margin-top:4.5mm">
      <div class="panel-head"><h3>Daily requests (all hits)</h3><span class="tag">Peak: ${esc(peakReqDayLabel)} · ${fmt(peakReqRow.sum.requests)}</span></div>
      <div class="daychart" style="height:30mm">${reqBars}</div>
      <div class="daylabels">${dayLabels}</div>
      <div class="metric-strip" style="margin-top:4mm">
        <div class="m"><div class="v">${fmt(peakPvRow.sum.pageViews)}</div><div class="l">Peak page views · ${esc(peakDayLabel)}</div></div>
        <div class="m"><div class="v">${fmt(peakReqRow.sum.requests)}</div><div class="l">Peak requests · ${esc(peakReqDayLabel)}</div></div>
        <div class="m"><div class="v">${fmt(currAvg.pv)}</div><div class="l">Average page views / day</div></div>
      </div>
      <p class="tiny" style="margin:3mm 0 0">${isFullMonth ? `${esc(fmtDayMonth(lastDate))} was the last day in this report.` : `Reporting period: ${esc(periodLabel)}.`} The latest day in the dataset recorded ${fmt(currentRows[currentRows.length - 1].sum.requests)} requests and ${fmt(currentRows[currentRows.length - 1].sum.pageViews)} page views.</p>
    </div>
    ${foot(3)}
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>03</b> / Traffic quality")}
    <p class="kicker">Who — or what — is visiting</p>
    <h2>${pct(botReq, totalPaths)}% of requests are scanner probes; channels are not visible yet.</h2>
    <p class="lead" style="max-width:172mm">Classifying the top ${fmt(pathRows.length)} paths (${fmt(totalPaths)} sampled requests, ${pathsCoverage}% of all requests): ${assetShare.toFixed(1)}% were static assets, ${botShare.toFixed(1)}% were bot or scanner probes and ${contentShare.toFixed(1)}% were site pages. Top scanner family ${esc(topBotGroup.name)} accounts for ${fmt(topBotGroup.count)} requests. Cloudflare zone data does not expose referrers or keywords here, so acquisition channels need GA4.</p>
    <div class="grid-2" style="margin-top:5mm; grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr)">
      <div class="panel">
        <div class="panel-head"><h3>Request mix</h3><span class="tag">Sampled paths</span></div>
        <div class="donut-wrap">
          <div class="donut"><div class="center"><div class="big">${pct(botReq, totalPaths)}%</div><div class="cap">Bot / scanner</div></div></div>
          <div class="legend">
            <div class="row"><span class="sw" style="background:var(--rose)"></span><span class="name">Bot / scanner</span><span class="val">${fmt(botReq)}</span><span class="pct">${pct(botReq, totalPaths)}%</span></div>
            <div class="row"><span class="sw" style="background:var(--gold)"></span><span class="name">Content pages</span><span class="val">${fmt(contentReq)}</span><span class="pct">${pct(contentReq, totalPaths)}%</span></div>
            <div class="row"><span class="sw" style="background:#D8CBBE"></span><span class="name">Static assets</span><span class="val">${fmt(assetReq)}</span><span class="pct">${pct(assetReq, totalPaths)}%</span></div>
          </div>
        </div>
        <p class="tiny" style="margin:3mm 0 0">Paths below /assets/, /favicon*, /robots.txt, /sitemap.xml and /llms.txt are assets; scanner patterns include /wp-*, .env, .git, config and backup files.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Top scanner families</h3><span class="tag">Sampled requests</span></div>
        <table class="mini compact scan">
          <thead><tr><th>Family</th><th style="text-align:right">Requests</th><th style="text-align:right">Share</th></tr></thead>
          <tbody>${botFamilyRows}</tbody>
        </table>
        <p class="tiny" style="margin:2.8mm 0 0">${botTopPaths.length ? `Top paths: ${botTopPaths.map((x) => `${esc(x.name)} ${fmt(x.count)}`).join(" · ")}. ` : ""}Shares are of ${fmt(totalPaths)} sampled requests.</p>
      </div>
    </div>
    <div class="grid-2" style="margin-top:5mm">
      <div class="panel">
        <div class="panel-head"><h3>Browser / client mix</h3><span class="tag">Sampled requests</span></div>
        <div class="bars">${browserBarsHtml}</div>
        <p class="tiny" style="margin:3mm 0 0">Over half of requests have no recognisable browser and ${unknownOsShare.toFixed(1)}% no recognisable OS — a strong automation signal.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>What this means</h3><span class="tag">Read-out</span></div>
        <p style="font-size:8.6pt;color:#3A352F;margin-bottom:2.6mm"><b>Bots are inflating every headline number.</b> Content pages are just ${contentShare.toFixed(1)}% of sampled requests, and traffic spikes can be mostly probes. Raw page views therefore overstate real prospect sessions.</p>
        <p style="font-size:8.6pt;color:#3A352F;margin-bottom:2.6mm"><b>Soft 404s hide the problem.</b> ${esc(soft200Sentence)}</p>
        <div class="note" style="margin-top:0">Block scanner paths at the edge, keep error responses clean, and use GA4 to measure channels and conversions for real prospects.</div>
      </div>
    </div>
    ${foot(4)}
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>04</b> / GA4 acquisition &amp; engagement")}
    <p class="kicker">Google Analytics 4</p>
    <h2>${ga4Headline}</h2>
    <p class="lead" style="max-width:172mm">${esc(ga4Lead)}</p>
    <div class="substats" style="margin-top:4.5mm">
      <div class="s"><div class="v">${fmt(gt.activeUsers)}</div><div class="l">Active users</div></div>
      <div class="s"><div class="v">${fmt(gt.sessions)}</div><div class="l">Sessions</div></div>
      <div class="s"><div class="v">${(gt.engagementRate * 100).toFixed(1)}%</div><div class="l">Engagement rate</div></div>
      <div class="s"><div class="v">${Math.round(gt.avgSessionDuration)}s</div><div class="l">Avg. session</div></div>
    </div>
    <div class="grid-2" style="margin-top:.5mm">
      <div class="panel">
        <div class="panel-head"><h3>Acquisition channels</h3><span class="tag">Sessions · GA4</span></div>
        ${ga4ChannelBars ? `<div class="bars">${ga4ChannelBars}</div>` : `<p class="tiny">No channel data for this period.</p>`}
        <p class="tiny" style="margin:3mm 0 0">GA4 attribution across default channel groups. Direct includes untagged links and bookmarks.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Events &amp; key events</h3><span class="tag">GA4</span></div>
        ${ga4EventsPanel}
        <p class="tiny" style="margin:3mm 0 0">${esc(gt.keyEvents > 0 ? `${fmt(gt.keyEvents)} key events recorded.` : "No key events recorded yet - define conversions in GA4 and GTM.")}</p>
      </div>
    </div>
    <div class="grid-2" style="margin-top:4mm">
      <div class="panel">
        <div class="panel-head"><h3>Top landing pages</h3><span class="tag">Sessions · GA4</span></div>
        ${ga4PagesPanel}
        <p class="tiny" style="margin:3mm 0 0">Entry pages from GA4; sessions and key events are attributed to the landing page.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Devices &amp; countries</h3><span class="tag">Active users</span></div>
        ${ga4AudiencePanel}
        <p class="tiny" style="margin:3mm 0 0">GA4 user-level device and geography, unlike the IP-based Cloudflare estimates.</p>
      </div>
    </div>
    <div class="note" style="margin-top:4mm"><b>GA4 measurement note.</b> ${ga4PeriodNote ? `${esc(ga4PeriodNote)} ` : ""}${esc(ga4KeyNote)}${ga4?.reason === "error" ? " GA4 could not be queried this run; the report will include it on the next successful run." : ""}</div>
    ${foot(5)}
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>05</b> / Audience &amp; devices")}
    <p class="kicker">Who is visiting</p>
    <h2>IP geography points to hosting hubs; ${esc(homeName)} is only ${homeShare.toFixed(1)}%.</h2>
    <p class="lead" style="max-width:172mm">Country data reflects where requests originate, and much of this site's traffic is hosting infrastructure: ${countryBars.slice(0, 3).map((x) => `${esc(x.label)} (${x.share.toFixed(1)}%)`).join(", ")} lead${homeCount ? `, while ${esc(homeName)} sits at ${fmt(homeCount)} requests (${homeShare.toFixed(1)}%)` : ""}. Desktop accounts for ${desktopShare.toFixed(1)}% of requests and mobile ${mobileShare.toFixed(1)}%.</p>
    <div class="grid-2 grid-2-wide" style="margin-top:5mm">
      <div class="panel">
        <div class="panel-head"><h3>Requests by country</h3><span class="tag">Top 10 · IP-based</span></div>
        <div class="bars">${countryBarsHtml}</div>
        <p class="tiny" style="margin:3mm 0 0">${esc(homeName)} is highlighted. Country is derived from the connecting IP address and includes bots and proxies.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Devices</h3><span class="tag">Requests</span></div>
        <div class="bars">${deviceBarsHtml}</div>
        <div class="divider" style="margin:3.5mm 0"></div>
        <div class="panel-head" style="margin-bottom:2.5mm"><h3>Operating systems</h3><span class="tag">Requests</span></div>
        <div class="bars">${osBarsHtml}</div>
        <p class="tiny" style="margin:3mm 0 0">${desktopShare > 75 ? `Desktop share (${desktopShare.toFixed(1)}%) is unusually high for a professional services site — another sign that bots skew the raw data.` : `Desktop share is ${desktopShare.toFixed(1)}% and mobile ${mobileShare.toFixed(1)}%.`}</p>
      </div>
    </div>
    <div class="note" style="margin-top:5mm"><b>Treat geographic shares as directional.</b> Cloudflare Web Analytics (RUM) samples were not used here; GA4 user-level country, device and channel reporting is on page 5.</div>
    ${foot(6)}
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>06</b> / Content performance")}
    <p class="kicker">What people look at</p>
    <h2>Service pages and case studies carry the attention.</h2>
    <p class="lead" style="max-width:172mm">Sampled 200-status content views total ${fmt(totalContentViews)}. ${esc(topCategory.name)} ${topCatVerb} for ${fmt(topCategory.views)} (${topCategory.share.toFixed(1)}%)${otherTopCatsText ? `, followed by ${esc(otherTopCatsText)}` : ""}. No single page exceeds ${topContentPageShare}% of content views.</p>
    <div class="grid-2 grid-2-wide" style="margin-top:5mm">
      <div class="panel">
        <div class="panel-head"><h3>Content views by category</h3><span class="tag">Sampled 200 views</span></div>
        <div class="bars">${categoryBarsHtml}</div>
        <p class="tiny" style="margin:3mm 0 0">Service pages include /services, /brand-identity, /business-automation, /e-commerce, /dashboards and /pwa. Company pages include /about, /contact, /privacy and /terms. Redirects are excluded.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Top pages</h3><span class="tag">Sampled 200 views</span></div>
        <table class="mini compact">
          <thead><tr><th>Page</th><th style="text-align:right">Views</th><th style="text-align:right">Share</th></tr></thead>
          <tbody>${topContentRows}</tbody>
        </table>
        <p class="tiny" style="margin:3mm 0 0">Top ${Math.min(10, contentPages.length)} rows shown; trailing slash normalised.</p>
      </div>
    </div>
    <div class="insights" style="margin-top:5.5mm">
      <div class="insight"><div class="n">01</div><h3>Service pages lead attention</h3><p>Service pages account for ${serviceShare.toFixed(1)}% of content views and work/case studies ${workShare.toFixed(1)}%. Cross-link each service with relevant case studies and a clear enquiry CTA.</p></div>
      <div class="insight"><div class="n">02</div><h3>The homepage carries entry</h3><p>Home accounts for ${fmt(catByKey.home?.views || 0)} views (${(catByKey.home?.share || 0).toFixed(1)}%). Make the hero point to services and selected work, and keep contact one tap away.</p></div>
      <div class="insight"><div class="n">03</div><h3>Case studies earn views</h3><p>Work/case studies drew ${fmt(catByKey.work?.views || 0)} views (${(catByKey.work?.share || 0).toFixed(1)}%) and company pages ${fmt(catByKey.company?.views || 0)} (${(catByKey.company?.share || 0).toFixed(1)}%). Add outcome-led case studies with clear next steps.</p></div>
    </div>
    <div class="note" style="margin-top:5mm">${fmt(redirectCount)} redirects add ${fmt(redirectCount)} requests (${redirectPct}% of all requests). Pick one canonical URL form, align internal links and the sitemap, and remove the extra hop.</div>
    ${foot(7)}
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>07</b> / Technical health")}
    <p class="kicker">What the logs reveal</p>
    <h2>Healthy responses, heavy 404 noise, and scanners at the door.</h2>
    <p class="lead" style="max-width:172mm">${pct(statusByCode["200"]?.count || 0, statusTotal)}% of requests returned 200, ${pct(statusByCode["404"]?.count || 0, statusTotal)}% returned 404, ${pct(statusByCode["301"]?.count || 0, statusTotal)}% were 301 redirects and ${pct(statusByCode["403"]?.count || 0, statusTotal)}% were 403s. Assets are ${assetShare.toFixed(1)}% of requests and ${assetBytesShare}% of the ${totals.gb.toFixed(2)} GB transferred.</p>
    <div class="grid-2" style="margin-top:5mm">
      <div class="panel">
        <div class="panel-head"><h3>HTTP status codes</h3><span class="tag">Sampled requests</span></div>
        ${statusBarsHtml}
        <p class="tiny" style="margin:2.5mm 0 0">${esc(statusNote)}</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Top bandwidth consumers</h3><span class="tag">${totals.gb.toFixed(2)} GB total</span></div>
        <div class="bars">${assetBarsHtml}</div>
        <p class="tiny" style="margin:3mm 0 0">Top 12 assets = ${top12AssetShare}% of all bytes.${topAsset ? ` ${esc(shortAsset(topAsset.name))} alone served ${mb(topAsset.bytes)} MB across ${fmt(topAsset.count)} requests.` : ""}</p>
      </div>
    </div>
    <div class="grid-2" style="margin-top:5mm">
      <div class="panel">
        <div class="panel-head"><h3>Caching &amp; delivery</h3><span class="tag">Requests</span></div>
        <div class="bars">${cacheBarsHtml}</div>
        <p class="tiny" style="margin:3mm 0 0">Daily zone totals show ${fmt(totals.cachedRequests)} of ${fmt(totals.requests)} requests (${totals.cachedPct.toFixed(1)}%) cached, carrying ${totals.cachedBytesPct.toFixed(1)}% of bytes. Cloudflare mitigated ${fmt(totals.threats)} threats in the period.</p>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Operational notes</h3><span class="tag">Read-out</span></div>
        <p style="font-size:8.5pt;color:#3A352F;margin-bottom:2.2mm"><b>404s are the main error signal.</b> ${fmt(statusByCode["404"]?.count || 0)} requests (${status404Share}%) returned 404 in the sample. Block scanner patterns at the edge so real broken links stand out.${esc(soft200Note)}</p>
        <p style="font-size:8.5pt;color:#3A352F;margin-bottom:2.2mm"><b>Automated traffic drives the 4xx volume.</b> ${esc(topBotGroup.name)} alone drew ${fmt(topBotGroup.count)} sampled requests. Blocking scanner paths cleans both performance and analytics.</p>
        <div class="note" style="margin-top:0">Cache coverage is strong. The bigger win is image and JS weight — right-size hero images, lazy-load below the fold and audit the Next.js chunks.</div>
      </div>
    </div>
    ${foot(8)}
  </div>
</section>

<section class="page">
  <div class="inner">
    ${brandHead("<b>08</b> / Recommendations")}
    <p class="kicker">What to do next</p>
    <h2>Stop paying for bot noise, then measure real customers.</h2>
    <p class="lead" style="max-width:172mm">The site is technically sound and service and case-study content is being seen. The next month should focus on blocking scanner traffic, cleaning error noise, measuring real prospects with GA4, and trimming image and JS weight.</p>
    <div class="recs" style="margin-top:6mm">${recsHtml}</div>
    <div class="callout" style="margin-top:6mm">
      <div class="big">${fmt(totals.pageViews)}</div>
      <div><h3>Page views · ${fmt(totals.requests)} requests · ${totals.gb.toFixed(2)} GB · ${days} days</h3><p>The audience is small but real. Clean the data, protect the edge and make every genuine visit count.</p></div>
    </div>
    <p class="kicker" style="margin-top:6mm">Suggested 30-day plan</p>
    <div class="plan">
      <div class="step"><div class="week">Week 1</div><h3>Block &amp; clean</h3><p>Add WAF rules for scanner paths. Keep unknown routes returning clean 404s. Verify status codes in Cloudflare.</p></div>
      <div class="step"><div class="week">Week 2</div><h3>Measure</h3><p>Finish GA4 configuration through GTM. Define contact-form and Maya lead events, then check Realtime and DebugView.</p></div>
      <div class="step"><div class="week">Week 3</div><h3>Lighten &amp; link</h3><p>Compress hero images, audit Next.js JS chunks, fix redirects and add case-study links on service pages.</p></div>
    </div>
    <div class="source"><b>Method &amp; source.</b> Figures are from Cloudflare Zone Analytics for ${esc(domain)} (zone ${esc(zoneId)}), pulled ${esc(fmtLongDate(todaySAST))}, covering ${esc(periodLabel)}. Totals for requests, page views, unique visitors, bandwidth, cached requests and threats are daily zone aggregates. Path, status, country, browser, device, OS and cache breakdowns use Cloudflare's adaptive sampled datasets (rounded to 10s) and are directional. "Unique visitors" is the sum of daily uniques and overcounts repeat visitors across days. Cloudflare Web Analytics RUM was not used for audience conclusions. Referrer and keyword data are not exposed in this zone dataset; GA4 acquisition and engagement figures come from the Google Analytics Data API (property ${config.ga4PropertyId || "n/a"})${ga4Ready ? ` covering ${esc(fmtDayMonth(ga4.dataStart || firstDate))}-${esc(fmtDayMonth(ga4.dataEnd || lastDate))}` : ""}. ${adaptiveClamped ? `Adaptive breakdowns cover ${esc(periodLabel && rangeLabel(adaptiveFromTs.slice(0, 10), lastDate))} because Cloudflare retains sampled data for about 31 days. ` : ""}Report generated automatically on ${esc(fmtLongDate(todaySAST))} for internal use.</div>
    ${foot(9)}
  </div>
</section>
</body>
</html>`;

const htmlPath = path.join(outputDir, `${brandName.replace(/\s+/g, "-")}-${monthKey}-Analytics-Report.html`);
const pdfPath = path.join(outputDir, `${brandName.replace(/\s+/g, "-")}-${monthKey}-Analytics-Report.pdf`);
fs.writeFileSync(htmlPath, html, "utf8");
console.log(`HTML written: ${htmlPath}`);

const chromeCandidates = [
  config.chromePath,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].filter(Boolean);
const chrome = chromeCandidates.find((p) => fs.existsSync(p));
if (!chrome) throw new Error("No Chrome or Edge executable found for PDF rendering.");
const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "mygrafix-report-chrome-"));
const fileUrl = `file:///${htmlPath.replace(/\\/g, "/")}`;
const render = spawnSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--virtual-time-budget=8000",
  `--user-data-dir=${profileDir}`,
  `--print-to-pdf=${pdfPath}`,
  fileUrl,
], { encoding: "utf8", timeout: 120000 });
try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
if (!fs.existsSync(pdfPath)) {
  throw new Error(`PDF rendering failed (exit ${render.status}): ${(render.stderr || "").slice(-500)}`);
}
console.log(`PDF written: ${pdfPath} (${(fs.statSync(pdfPath).size / 1024).toFixed(0)} KB)`);

if (args["no-email"]) {
  console.log("Email skipped (--no-email).");
  process.exit(0);
}

// ---------- email ----------
const subject = `${brandName} website analytics — ${monthLabel}`;
const emailHtml = `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;background:#F5F0E8;padding:24px;">
  <div style="background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #E2D9CC;">
    <div style="background:#111111;padding:22px 24px;text-align:center;">
      <div style="font-family:Arial,Helvetica,sans-serif;font-weight:800;font-size:21px;letter-spacing:.5px;color:#F5F0E8;">MY GRAFIX <span style="color:#FF7A1A;">MEDIA</span></div>
      <p style="color:#FF9B4D;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin:6px 0 0;">Website analytics</p>
    </div>
    <div style="padding:24px;color:#3A352F;font-size:14px;line-height:1.6;">
      <h2 style="font-family:Arial,Helvetica,sans-serif;color:#111111;margin-top:0;">${esc(monthLabel)} report is attached</h2>
      <p>Hi ${esc(brandName)} team,</p>
      <p>Please find the ${esc(monthLabel)} website analytics report for <strong>${esc(domain)}</strong> attached as a PDF (${esc(periodLabel)}).</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:13px;">
        <tr><td style="padding:7px 10px;background:#F5F0E8;border:1px solid #E2D9CC;">Page views</td><td style="padding:7px 10px;border:1px solid #E2D9CC;font-weight:700;">${fmt(totals.pageViews)}</td></tr>
        <tr><td style="padding:7px 10px;background:#F5F0E8;border:1px solid #E2D9CC;">Requests</td><td style="padding:7px 10px;border:1px solid #E2D9CC;font-weight:700;">${fmt(totals.requests)}</td></tr>
        <tr><td style="padding:7px 10px;background:#F5F0E8;border:1px solid #E2D9CC;">Bandwidth</td><td style="padding:7px 10px;border:1px solid #E2D9CC;font-weight:700;">${totals.gb.toFixed(2)} GB</td></tr>
        <tr><td style="padding:7px 10px;background:#F5F0E8;border:1px solid #E2D9CC;">Bot / scanner requests</td><td style="padding:7px 10px;border:1px solid #E2D9CC;font-weight:700;">${pct(botReq, totalPaths)}%</td></tr>
      </table>
      <p>${esc(insight1Text)}</p>
      <p>${esc(insight2Text)}</p>
      <p style="margin-top:20px;">Regards,<br><strong>My Grafix Media</strong></p>
    </div>
    <div style="padding:14px 24px;text-align:center;color:#8A7B6C;font-size:11px;background:#F5F0E8;border-top:1px solid #EFE8DC;">Prepared for ${esc(brandName)} · ${esc(domain)}</div>
  </div>
</div>`;

const payload = {
  clientId: config.clientId,
  subject,
  html: emailHtml,
  filename: path.basename(pdfPath),
  pdfBase64: fs.readFileSync(pdfPath).toString("base64"),
  cc: config.cc || [],
};
if (args.to) payload.to = String(args.to).split(",").map((s) => s.trim()).filter(Boolean);

const res = await fetch(config.emailApiUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-report-secret": config.reportSecret },
  body: JSON.stringify(payload),
});
const result = await res.json().catch(() => ({}));
if (!res.ok || !result.success) {
  throw new Error(`Report email failed (HTTP ${res.status}): ${JSON.stringify(result)}`);
}
console.log(`Email sent: id=${result.id} to=${JSON.stringify(result.to)} cc=${JSON.stringify(result.cc)}`);
