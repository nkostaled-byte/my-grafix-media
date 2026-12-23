"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { MOTION_WORKS, type MotionWork } from "@/lib/motion-works";

/**
 * Motion work tiles adapted from the "Interactive Video Player" component by
 * @reuno-ui (Skiper67) on 21st.dev:
 * https://21st.dev/@reuno-ui/components/skiper67
 *
 * Tiles play a short muted preview loop when they enter the viewport. Click
 * opens a full-screen, blurred-backdrop modal player with the complete film,
 * native media controls, keyboard navigation and close on Escape.
 */

const ASPECT: Record<MotionWork["aspect"], string> = {
  "16/9": "aspect-video",
  "9/16": "aspect-[9/16]",
  "1/1": "aspect-square",
  "5/4": "aspect-[5/4]",
  "4/5": "aspect-[4/5]",
};

function MotionCard({
  work,
  paused,
  onOpen,
}: {
  work: MotionWork;
  paused: boolean;
  onOpen: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.35),
      { threshold: [0, 0.35, 0.75] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (inView && !paused && !reduce) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [inView, paused]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onOpen}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer(null)}
      aria-label={`Play ${work.title} full screen`}
      className="group relative mb-5 block w-full cursor-pointer break-inside-avoid overflow-hidden rounded-[8px] border border-border bg-surface text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-brand"
    >
      <div className={`relative w-full overflow-hidden bg-foreground ${ASPECT[work.aspect]}`}>
        <video
          ref={videoRef}
          data-motion-preview
          src={work.preview}
          poster={work.poster}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
          aria-hidden="true"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
        />

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/15" />

        <span className="mono-label pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
          {work.category}
        </span>
        <span className="mono-label pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
          {work.duration}
        </span>

        <span className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 p-4 md:p-5">
          <span className="mono-label mb-1.5 block text-white/65">{work.client}</span>
          <span className="block text-lg font-medium leading-tight tracking-[-0.02em] text-white md:text-xl">
            {work.title}
          </span>
        </span>

        <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-xl md:hidden">
          <Play size={17} fill="currentColor" aria-hidden="true" />
        </span>

        {pointer && (
          <span
            className="pointer-events-none absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-[#111111] shadow-xl md:inline-flex"
            style={{ left: pointer.x, top: pointer.y }}
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Play film
          </span>
        )}
      </div>
    </button>
  );
}

function MotionPlayer({
  work,
  index,
  onClose,
  onStep,
}: {
  work: MotionWork;
  index: number;
  onClose: () => void;
  onStep: (direction: 1 | -1) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const timer = window.setTimeout(() => {
      video.play().catch(() => {});
    }, 80);
    return () => window.clearTimeout(timer);
  }, [work.slug]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${work.title} video player`}
      className="fixed inset-0 z-[260] flex items-center justify-center bg-black/90 p-3 backdrop-blur-2xl md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={onClose}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-25 blur-3xl"
        style={{ backgroundImage: `url(${work.poster})` }}
      />

      <motion.div
        className="relative z-10 flex h-full max-h-[92vh] w-full max-w-[1400px] flex-col"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.28, ease: [0.33, 1, 0.68, 1] }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 pb-4 text-white md:pb-5">
          <div className="min-w-0">
            <p className="mono-label text-white/60">
              {work.category} · {work.client} · {work.duration}
            </p>
            <h2 className="mt-1 truncate text-lg font-medium tracking-[-0.02em] md:text-2xl">
              {work.title}
            </h2>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close video player"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center">
          <video
            key={work.slug}
            ref={videoRef}
            src={work.full}
            poster={work.poster}
            controls
            autoPlay
            playsInline
            preload="auto"
            className="max-h-full max-w-full rounded-[6px] bg-black shadow-2xl"
          />
        </div>

        <div className="mt-4 flex shrink-0 flex-col gap-4 text-white md:mt-5 md:flex-row md:items-end md:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-white/70">
            {work.description}
          </p>
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label="Previous film"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <span className="mono-label min-w-[68px] text-center text-white/65">
              {String(index + 1).padStart(2, "0")} / {String(MOTION_WORKS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label="Next film"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function MotionGraphicsShowcase() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeWork = activeIndex === null ? null : MOTION_WORKS[activeIndex];

  const closePlayer = useCallback(() => setActiveIndex(null), []);
  const stepPlayer = useCallback((direction: 1 | -1) => {
    setActiveIndex((current) => {
      if (current === null) return current;
      return (current + direction + MOTION_WORKS.length) % MOTION_WORKS.length;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) => {
          if (current === null) return current;
          return (current - 1 + MOTION_WORKS.length) % MOTION_WORKS.length;
        });
      }
      if (event.key === "ArrowRight") {
        setActiveIndex((current) => {
          if (current === null) return current;
          return (current + 1) % MOTION_WORKS.length;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex]);

  return (
    <>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {MOTION_WORKS.map((work, index) => (
          <MotionCard
            key={work.slug}
            work={work}
            paused={activeIndex !== null}
            onOpen={() => setActiveIndex(index)}
          />
        ))}
      </div>

      <AnimatePresence>
        {activeWork && activeIndex !== null && (
          <MotionPlayer
            work={activeWork}
            index={activeIndex}
            onClose={closePlayer}
            onStep={stepPlayer}
          />
        )}
      </AnimatePresence>
    </>
  );
}
