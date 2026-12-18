"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { CoverflowCarousel, type CoverflowSlide } from "@/components/ui/coverflow-carousel";
import { EASE } from "@/lib/motion";
import type { Project } from "@/lib/projects";

/**
 * Coverflow of website/app screenshots with the selected project's details
 * and actions underneath. Used on the Works page so visitors can move through
 * every project before opening a case study or visiting the live site.
 */
export function ProjectCoverflow({
  projects,
  label = "Websites and apps",
}: {
  projects: Project[];
  label?: string;
}) {
  const [selected, setSelected] = useState(0);
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const safeIndex = projects.length ? Math.min(selected, projects.length - 1) : 0;
  const active = projects[safeIndex];
  const zoomProject = zoomIndex !== null ? projects[zoomIndex] ?? null : null;

  useEffect(() => {
    if (!zoomProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomIndex(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [zoomProject]);

  const slides: CoverflowSlide[] = projects.map((project) => ({
    src: project.image,
    alt: `${project.title} — ${project.description}`,
    title: project.title,
    subtitle: project.client,
    meta: [
      { label: "Category", value: project.category },
      { label: "Year", value: project.year },
    ],
  }));

  return (
    <>
      <div className="overflow-hidden">
        <CoverflowCarousel
          slides={slides}
          showNavigation={projects.length > 1}
          showPagination={projects.length > 1}
          onSlideChange={setSelected}
          onSlideClick={setZoomIndex}
          label={label}
          cardWidth="clamp(300px, 48vw, 760px)"
          cardHeight="clamp(187.5px, 30vw, 475px)"
        />
      </div>

      {active && (
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: EASE.out }}
          className="mx-auto mt-10 grid max-w-[1200px] grid-cols-1 gap-8 rounded-[12px] border border-border bg-surface p-7 md:grid-cols-12 md:p-10"
        >
          <div className="md:col-span-7">
            <p className="mono-label mb-3 text-subtle">
              {active.category} · {active.year}
            </p>
            <h3 className="display-lg mb-3 text-2xl md:text-4xl">{active.title}</h3>
            <p className="text-base leading-relaxed text-muted md:text-lg">
              {active.description}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-subtle">{active.summary}</p>
          </div>
          <div className="flex flex-col justify-center gap-3 md:col-span-5 md:items-end">
            <Button href={`/work/${active.id}`} size="large">
              View Case Study
            </Button>
            {active.url && (
              <Button
                href={active.url}
                target="_blank"
                rel="noreferrer"
                variant="secondary"
                size="large"
              >
                Visit Website
              </Button>
            )}
            <span className="mono-label mt-1 text-subtle">{active.client}</span>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {zoomProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${zoomProject.title} preview`}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setZoomIndex(null)}
          >
            <motion.div
              className="flex w-full max-w-[1200px] flex-col gap-3"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={zoomProject.image}
                alt={`${zoomProject.title} — ${zoomProject.description}`}
                draggable={false}
                className="max-h-[76svh] w-full rounded-xl object-contain shadow-2xl"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 text-white">
                <div>
                  <p className="text-sm font-medium">{zoomProject.title}</p>
                  <p className="text-xs text-white/65">
                    {zoomProject.category} · {zoomProject.year}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button href={`/work/${zoomProject.id}`}>View Case Study</Button>
                  {zoomProject.url && (
                    <Button
                      href={zoomProject.url}
                      target="_blank"
                      rel="noreferrer"
                      variant="secondary"
                    >
                      Visit Website
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => setZoomIndex(null)}
                    className="ml-2 px-3 py-1.5 text-sm text-white/70 transition-colors hover:text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
