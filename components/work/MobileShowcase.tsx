"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { EASE } from "@/lib/motion";
import { getProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

const SCREEN_META = [
  {
    label: "Home",
    copy: "The brand at a glance, with quick routes into dining, washes, events and bookings.",
  },
  {
    label: "Menu",
    copy: "The full Dine & Grill menu, built for thumb scrolling and late-night cravings.",
  },
  {
    label: "Detailing",
    copy: "Car wash and detailing packages, with prices and what each treatment includes.",
  },
  {
    label: "Booking",
    copy: "Reserve a table or book a wash without leaving the installed app.",
  },
];

const HIGHLIGHTS = [
  "No app store needed",
  "Opens full screen",
  "Same build as the website",
];

export function MobileShowcase() {
  const project = getProject("mgiftana");
  const screens = project?.mobile ?? [];
  const [active, setActive] = useState(0);

  if (!project || screens.length === 0) return null;

  const index = Math.min(active, screens.length - 1);
  const meta = SCREEN_META[index] ?? { label: `Screen ${index + 1}`, copy: "" };
  const next = () => setActive((current) => (current + 1) % screens.length);

  return (
    <div className="relative overflow-hidden rounded-[12px] border border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_80%_at_20%_35%,rgba(255,122,26,0.1),transparent_65%)]"
      />
      <div className="relative grid grid-cols-1 items-center gap-12 px-6 py-12 md:px-12 lg:grid-cols-12 lg:gap-16 lg:px-14 lg:py-14">
        {/* Phone */}
        <div className="flex justify-center lg:col-span-6">
          <div className="relative flex w-full items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[350px] w-[350px] rounded-full bg-[radial-gradient(circle,rgba(255,122,26,0.16),transparent_68%)] blur-2xl"
            />
            <div className="relative" style={{ width: "clamp(230px, 56vw, 288px)" }}>
              <div
                aria-hidden="true"
                className="absolute -bottom-5 left-1/2 h-14 w-[78%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-2xl"
              />
              <span aria-hidden="true" className="absolute -left-[3px] top-[84px] h-8 w-[3px] rounded-l bg-[#2c2c30]" />
              <span aria-hidden="true" className="absolute -left-[3px] top-[124px] h-12 w-[3px] rounded-l bg-[#2c2c30]" />
              <span aria-hidden="true" className="absolute -left-[3px] top-[182px] h-12 w-[3px] rounded-l bg-[#2c2c30]" />
              <span aria-hidden="true" className="absolute -right-[3px] top-[146px] h-[70px] w-[3px] rounded-r bg-[#2c2c30]" />

              <div className="relative rounded-[3rem] bg-gradient-to-b from-[#4b4b50] via-[#17171a] to-[#09090b] p-[3px] shadow-[0_36px_70px_-24px_rgba(0,0,0,.8),0_12px_24px_-12px_rgba(0,0,0,.5)]">
                <div className="rounded-[2.88rem] bg-[#0a0a0c] p-[7px] ring-1 ring-white/10">
                  <div
                    id="mobile-app-screen"
                    role="tabpanel"
                    aria-labelledby={`mobile-app-tab-${index}`}
                    className="relative overflow-hidden rounded-[2.4rem] bg-black"
                    style={{ aspectRatio: "780 / 1688" }}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.img
                        key={screens[index]}
                        src={screens[index]}
                        alt={`${project.title} app ${meta.label} screen`}
                        draggable={false}
                        className="absolute inset-0 h-full w-full select-none object-cover"
                        initial={{ opacity: 0, scale: 1.025 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.26, ease: EASE.out }}
                      />
                    </AnimatePresence>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Show next app screen"
                      className="absolute inset-0 z-10 block h-full w-full cursor-pointer rounded-[2.4rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-brand"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 rounded-[2.4rem] bg-gradient-to-br from-white/12 via-transparent to-transparent opacity-40"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Copy and screen switcher */}
        <div className="lg:col-span-6">
          <h3 className="display-lg text-2xl md:text-3xl lg:text-4xl">
            Mgiftana on the home screen.
          </h3>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            One codebase serves the full restaurant site on desktop and the
            installable app on a phone. Open it once, add it to the home screen,
            and it opens full screen like any other app.
          </p>

          <div
            role="tablist"
            aria-label="Mgiftana app screens"
            className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {screens.map((screen, i) => {
              const label = SCREEN_META[i]?.label ?? `Screen ${i + 1}`;
              const isActive = i === index;
              return (
                <button
                  key={screen}
                  type="button"
                  role="tab"
                  id={`mobile-app-tab-${i}`}
                  aria-selected={isActive}
                  aria-controls="mobile-app-screen"
                  onClick={() => setActive(i)}
                  className={cn(
                    "rounded-[8px] border px-3 py-2.5 text-left transition-colors duration-200",
                    isActive
                      ? "border-accent-brand bg-accent-brand/10 text-foreground"
                      : "border-border bg-background/40 text-muted hover:border-foreground/25 hover:text-foreground",
                  )}
                >
                  <span className="mono-label mb-1 block text-[10px] text-subtle">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-medium">{label}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 min-h-[3rem] max-w-xl text-sm leading-relaxed text-muted md:text-base">
            {meta.copy}
          </p>

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-subtle">
                <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-accent-brand" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={`/work/${project.id}`}>View Case Study</Button>
            {project.url && (
              <Button href={project.url} target="_blank" rel="noreferrer" variant="secondary">
                Open Live App
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
