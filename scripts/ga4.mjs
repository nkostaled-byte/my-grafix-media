/**
 * Minimal GA4 Data API helper (service account JWT, no external dependencies).
 */
import fs from "node:fs";
import crypto from "node:crypto";

const tokenCache = new Map();
const b64url = (value) => Buffer.from(value).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

async function getAccessToken(keyPath) {
  const stat = fs.statSync(keyPath);
  const cacheKey = `${keyPath}:${stat.mtimeMs}`;
  if (tokenCache.has(cacheKey)) return tokenCache.get(cacheKey);
  const key = JSON.parse(fs.readFileSync(keyPath, "utf8"));
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: key.client_email,
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud: key.token_uri,
      iat: now,
      exp: now + 3600,
    })
  );
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const jwt = `${header}.${claim}.${b64url(signer.sign(key.private_key))}`;
  const res = await fetch(key.token_uri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  const body = await res.json();
  if (!res.ok || !body.access_token) throw new Error(`GA4 auth failed (HTTP ${res.status}): ${JSON.stringify(body)}`);
  tokenCache.set(cacheKey, body.access_token);
  return body.access_token;
}

function isoFromGa4Date(value) {
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

/**
 * Fetch the GA4 report for a date range. Returns { available: false } when the
 * property has no data for the range, and throws on auth/API errors.
 */
export async function fetchGa4Report({ keyPath, propertyId, startDate, endDate }) {
  if (!keyPath || !propertyId) return { available: false, reason: "not-configured" };
  if (!fs.existsSync(keyPath)) return { available: false, reason: "missing-key" };
  const token = await getAccessToken(keyPath);
  const runReport = async (body, required = false) => {
    const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ dateRanges: [{ startDate, endDate }], ...body }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (required) throw new Error(`GA4 report failed (HTTP ${res.status}): ${JSON.stringify(data)}`);
      return null;
    }
    return data;
  };
  const rowsOf = (data) => {
    if (!data) return [];
    const headers = (data.metricHeaders || []).map((h) => h.name);
    const dims = (data.dimensionHeaders || []).map((h) => h.name);
    return (data.rows || []).map((row) => {
      const out = {};
      dims.forEach((name, i) => { out[name] = row.dimensionValues?.[i]?.value ?? ""; });
      headers.forEach((name, i) => { out[name] = Number(row.metricValues?.[i]?.value ?? 0); });
      return out;
    });
  };

  const [totalsRaw, dailyRaw, channelsRaw, pagesRaw, landingRaw, devicesRaw, countriesRaw, browsersRaw, eventsRaw] = await Promise.all([
    runReport({ metrics: [{ name: "activeUsers" }, { name: "newUsers" }, { name: "sessions" }, { name: "screenPageViews" }, { name: "engagementRate" }, { name: "averageSessionDuration" }, { name: "keyEvents" }] }, true),
    runReport({ dimensions: [{ name: "date" }], metrics: [{ name: "activeUsers" }, { name: "sessions" }, { name: "screenPageViews" }], orderBys: [{ dimension: { dimensionName: "date" } }], limit: 100 }, true),
    runReport({ dimensions: [{ name: "sessionDefaultChannelGroup" }], metrics: [{ name: "activeUsers" }, { name: "sessions" }, { name: "keyEvents" }], orderBys: [{ metric: { metricName: "sessions" }, desc: true }], limit: 10 }),
    runReport({ dimensions: [{ name: "pagePath" }], metrics: [{ name: "screenPageViews" }, { name: "sessions" }, { name: "activeUsers" }, { name: "keyEvents" }, { name: "engagementRate" }], orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }], limit: 10 }),
    runReport({ dimensions: [{ name: "landingPage" }], metrics: [{ name: "sessions" }, { name: "activeUsers" }, { name: "keyEvents" }, { name: "engagementRate" }], orderBys: [{ metric: { metricName: "sessions" }, desc: true }], limit: 10 }),
    runReport({ dimensions: [{ name: "deviceCategory" }], metrics: [{ name: "activeUsers" }, { name: "sessions" }], orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }], limit: 5 }),
    runReport({ dimensions: [{ name: "country" }], metrics: [{ name: "activeUsers" }, { name: "sessions" }], orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }], limit: 10 }),
    runReport({ dimensions: [{ name: "browser" }], metrics: [{ name: "activeUsers" }, { name: "sessions" }], orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }], limit: 6 }),
    runReport({ dimensions: [{ name: "eventName" }], metrics: [{ name: "eventCount" }, { name: "keyEvents" }], orderBys: [{ metric: { metricName: "eventCount" }, desc: true }], limit: 12 }),
  ]);

  const totalsRows = rowsOf(totalsRaw);
  const daily = rowsOf(dailyRaw)
    .map((r) => ({ date: isoFromGa4Date(r.date), activeUsers: r.activeUsers, sessions: r.sessions, pageViews: r.screenPageViews }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const totals = totalsRows[0] || { activeUsers: 0, newUsers: 0, sessions: 0, screenPageViews: 0, engagementRate: 0, averageSessionDuration: 0, keyEvents: 0 };
  const hasData = totals.sessions > 0 || totals.activeUsers > 0 || daily.length > 0;

  return {
    available: hasData,
    propertyId,
    // true when the property returned data, but some days in the range had none
    partial: hasData && daily.length > 0 && daily[0].date > startDate,
    dataStart: daily[0]?.date || null,
    dataEnd: daily[daily.length - 1]?.date || null,
    totals: {
      activeUsers: totals.activeUsers || 0,
      newUsers: totals.newUsers || 0,
      sessions: totals.sessions || 0,
      pageViews: totals.screenPageViews || 0,
      engagementRate: totals.engagementRate || 0,
      avgSessionDuration: totals.averageSessionDuration || 0,
      keyEvents: totals.keyEvents || 0,
    },
    daily,
    channels: rowsOf(channelsRaw).map((r) => ({ name: r.sessionDefaultChannelGroup || "(not set)", users: r.activeUsers, sessions: r.sessions, keyEvents: r.keyEvents })),
    pages: rowsOf(pagesRaw).map((r) => ({ path: r.pagePath || "/", pageViews: r.screenPageViews, sessions: r.sessions, users: r.activeUsers, keyEvents: r.keyEvents, engagementRate: r.engagementRate || 0 })),
    landingPages: rowsOf(landingRaw).map((r) => ({ path: r.landingPage || "/", sessions: r.sessions, users: r.activeUsers, keyEvents: r.keyEvents, engagementRate: r.engagementRate || 0 })),
    devices: rowsOf(devicesRaw).map((r) => ({ name: r.deviceCategory || "unknown", users: r.activeUsers, sessions: r.sessions })),
    countries: rowsOf(countriesRaw).map((r) => ({ name: r.country || "Unknown", users: r.activeUsers, sessions: r.sessions })),
    browsers: rowsOf(browsersRaw).map((r) => ({ name: r.browser || "Unknown", users: r.activeUsers, sessions: r.sessions })),
    events: rowsOf(eventsRaw).map((r) => ({ name: r.eventName, count: r.eventCount, keyEvents: r.keyEvents || 0 })),
  };
}
