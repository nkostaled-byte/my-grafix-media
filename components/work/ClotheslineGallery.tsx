"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";

type LineItem = { src: string; alt: string };

const FLYER_ITEMS: LineItem[] = [
  { src: "/images/branding/flyers/chilled-sunday.webp", alt: "Chilled Sunday with Mlindo The Vocalist flyer" },
  { src: "/images/branding/flyers/friday-ladies-night.webp", alt: "Friday Ladies Night 28 August 2026 flyer" },
  { src: "/images/branding/flyers/heritage-day.webp", alt: "Heritage Day flyer" },
  { src: "/images/branding/flyers/kids-fun-fest-2026.webp", alt: "Kids Fun Fest 2026 flyer" },
  { src: "/images/branding/flyers/takealot-year-end-function.webp", alt: "Takealot year end function flyer" },
  { src: "/images/branding/flyers/womens-month-wrap-up.webp", alt: "Women's Month wrap up Sunday flyer" },
  { src: "/images/branding/flyers/womens-month-wrap-up-2.webp", alt: "Women's Month wrap up Sunday 2 flyer" },
];

const APPAREL_ITEMS: LineItem[] = [
  { src: "/images/branding/apparel-line/tribe-tee-white.webp", alt: "TRIBE white Ndebele knit t-shirt" },
  { src: "/images/branding/apparel-line/love-hoodie.webp", alt: "Play With Other Kids Love Controllers blue hoodie" },
  { src: "/images/branding/apparel-line/spaceman-sweater.webp", alt: "Play With Other Kids Spaceman sweatshirt" },
  { src: "/images/branding/apparel-line/tribe-tee-navy.webp", alt: "TRIBE navy Ndebele knit t-shirt" },
  { src: "/images/branding/apparel-line/spaceman-hoodie.webp", alt: "Play With Other Kids Spaceman hoodie" },
  { src: "/images/branding/apparel-line/love-sweater.webp", alt: "Play With Other Kids Love Controllers sweatshirt" },
];

const VARIANTS = {
  flyers: {
    items: FLYER_ITEMS,
    itemWidth: 192,
    itemHeight: 244,
    spacing: 92,
    lineSag: 148,
    lineColor: "#a88863",
    ariaLabel: "Hanging print gallery",
    hint: "Drag or scroll · ← → · click a flyer",
    label: "Flyers",
  },
  apparel: {
    items: APPAREL_ITEMS,
    itemWidth: 220,
    itemHeight: 220,
    spacing: 64,
    lineSag: 124,
    lineColor: "#a88863",
    ariaLabel: "Hanging apparel gallery",
    hint: "Drag or scroll · ← → · click a piece",
    label: "Apparel",
  },
} as const;

const SWING = 21;
const SETTLE_TIME = 1.7;
const ROPE_Y = 64;
const TRACK_PAD = 64;
const CORNER_RADIUS = 0;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const pegStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: -15,
  width: 14,
  height: 34,
  marginLeft: -7,
  borderRadius: 3,
  background:
    "linear-gradient(180deg, transparent 0 14px, rgba(205,210,216,.9) 14px 17px, transparent 17px), linear-gradient(90deg, #6f5132 0%, #c8a474 34%, #f0d9b3 48%, #b08f62 66%, #5f452a 100%)",
  boxShadow:
    "0 3px 5px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.5), inset 0 -2px 3px rgba(0,0,0,.25)",
  pointerEvents: "none",
  zIndex: 3,
};

export function ClotheslineGallery({
  variant = "flyers",
}: {
  variant?: keyof typeof VARIANTS;
}) {
  const cfg = VARIANTS[variant];
  const items = cfg.items;
  const N = items.length;
  const itemW = cfg.itemWidth;
  const itemH = cfg.itemHeight;
  const spacing = cfg.spacing;
  const lineSag = cfg.lineSag;
  const trackW = TRACK_PAD * 2 + N * itemW + (N - 1) * spacing;
  const stageH = ROPE_Y + lineSag + itemH + 58;
  const ropePath = `M 0 ${ROPE_Y} Q ${trackW / 2} ${ROPE_Y + lineSag * 2} ${trackW} ${ROPE_Y}`;
  const anchors = items.map((_, i) => {
    const x = TRACK_PAD + i * (itemW + spacing) + itemW / 2;
    const t = x / trackW;
    return { x, y: ROPE_Y + 4 * lineSag * t * (1 - t) };
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const printRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;
    const prints = printRefs.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let stageW = stage.clientWidth;
    let maxX = Math.max(0, trackW - stageW);
    let x = 0;
    let vx = 0;
    let raf = 0;
    let lastFrame = 0;
    const angles = new Float32Array(N);
    const vels = new Float32Array(N);
    const factors = Array.from({ length: N }, (_, i) => 0.88 + 0.22 * Math.sin(i * 1.7 + 0.6));
    const omega0 = 4.9;
    const lambda = Math.log(50) / Math.max(0.1, SETTLE_TIME);

    function writeTrack() {
      track!.style.transform = `translate3d(${-x}px, 0, 0)`;
    }
    function writePrints() {
      for (let i = 0; i < N; i++) {
        const el = prints[i];
        if (el) el.style.transform = `rotate(${angles[i].toFixed(2)}deg)`;
      }
    }
    function impulse(amount: number) {
      if (reduced || amount === 0) return;
      for (let i = 0; i < N; i++) vels[i] = clamp(vels[i] + amount * factors[i], -450, 450);
      ensureLoop();
    }
    function ensureLoop() {
      if (reduced || raf) return;
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    }
    function frame(now: number) {
      if (!lastFrame) lastFrame = now;
      const dt = Math.min(0.034, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;

      if (!dragging && Math.abs(vx) > 0.5) {
        x += vx * dt;
        vx *= Math.exp(-4.2 * dt);
        if (x <= 0) {
          x = 0;
          vx = Math.abs(vx) * 0.2;
        } else if (x >= maxX) {
          x = maxX;
          vx = -Math.abs(vx) * 0.2;
        }
        if (Math.abs(vx) < 4) vx = 0;
      }

      let energy = Math.abs(vx);
      for (let i = 0; i < N; i++) {
        const a = angles[i];
        const v = vels[i];
        const acc = -omega0 * omega0 * a - 2 * lambda * v;
        let nv = v + acc * dt;
        let na = a + nv * dt;
        if (Math.abs(na) > SWING) {
          na = Math.sign(na) * SWING;
          nv *= -0.3;
        }
        if (Math.abs(na) < 0.02 && Math.abs(nv) < 0.06) {
          angles[i] = 0;
          vels[i] = 0;
        } else {
          angles[i] = na;
          vels[i] = nv;
          energy += Math.abs(nv) + Math.abs(na) * 2;
        }
      }

      writeTrack();
      writePrints();
      if (dragging || energy > 0.5) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
        lastFrame = 0;
        vx = 0;
      }
    }

    let dragging = false;
    let moved = false;
    let pointerId: number | null = null;
    let pressIndex = -1;
    let startClientX = 0;
    let startOffset = 0;
    let lastMoveT = 0;

    function onDown(e: PointerEvent) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target instanceof Element ? e.target.closest("[data-print]") : null;
      pressIndex = target ? Number((target as HTMLElement).dataset.print) : -1;
      dragging = true;
      moved = false;
      pointerId = e.pointerId;
      startClientX = e.clientX;
      startOffset = x;
      lastMoveT = performance.now();
      vx = 0;
      stage!.style.cursor = "grabbing";
      try {
        stage!.setPointerCapture(e.pointerId);
      } catch {}
    }

    function onMove(e: PointerEvent) {
      if (!dragging || e.pointerId !== pointerId) return;
      const total = e.clientX - startClientX;
      if (!moved && Math.abs(total) > 4) moved = true;
      if (!moved) return;
      const next = clamp(startOffset - total, 0, maxX);
      const dx = next - x;
      if (dx === 0) return;
      x = next;
      writeTrack();
      const now = performance.now();
      const dt = Math.max(8, now - lastMoveT);
      lastMoveT = now;
      if (!reduced) {
        vx = clamp((dx / dt) * 1000, -3000, 3000);
        impulse(-dx * 1.3);
      }
    }

    function onUp(e: PointerEvent) {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      stage!.style.cursor = "";
      try {
        stage!.releasePointerCapture(e.pointerId);
      } catch {}
      if (!moved) {
        vx = 0;
        if (pressIndex >= 0) setActive(pressIndex);
        return;
      }
      if (reduced) {
        vx = 0;
        return;
      }
      if (performance.now() - lastMoveT > 110) vx = 0;
      if (vx !== 0) impulse(-vx * 0.16);
      ensureLoop();
    }

    function onCancel() {
      dragging = false;
      pointerId = null;
      vx = 0;
      stage!.style.cursor = "";
    }

    function onWheel(e: WheelEvent) {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta) return;
      const dir = delta > 0 ? 1 : -1;
      const atEdge = (dir > 0 && x >= maxX - 1) || (dir < 0 && x <= 1);
      if (atEdge) return;
      e.preventDefault();
      if (reduced) {
        x = clamp(x + delta, 0, maxX);
        writeTrack();
        return;
      }
      vx = clamp(vx + delta * 4.5, -2600, 2600);
      impulse(-delta * 0.8);
      ensureLoop();
    }

    function onKey(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const step = (itemW + spacing) * 0.85;
      const delta = e.key === "ArrowRight" ? step : -step;
      const next = clamp(x + delta, 0, maxX);
      if (next === x) return;
      e.preventDefault();
      if (reduced) {
        x = next;
        writeTrack();
        return;
      }
      vx = clamp((next - x) * 5.5, -2600, 2600);
      impulse(-(next - x) * 0.45);
      ensureLoop();
    }

    const ro = new ResizeObserver(() => {
      stageW = stage.clientWidth;
      maxX = Math.max(0, trackW - stageW);
      if (x > maxX) {
        x = maxX;
        writeTrack();
      }
    });
    ro.observe(stage);

    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onCancel);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("keydown", onKey);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onCancel);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("keydown", onKey);
    };
    // Geometry is fixed per variant; the engine only rebuilds when the variant changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [active]);

  const isApparel = variant === "apparel";

  return (
    <>
      <div
        ref={stageRef}
        role="region"
        aria-label={cfg.ariaLabel}
        tabIndex={0}
        className={`relative w-full touch-pan-y cursor-grab select-none overflow-hidden rounded-[12px] border border-border ${
          isApparel ? "bg-[#c8bfb3] dark:bg-[#141210]" : ""
        }`}
        style={{
          height: stageH,
          background: isApparel
            ? undefined
            : "radial-gradient(120% 100% at 50% 0%, rgb(var(--color-surface)) 0%, rgb(var(--color-surface-raised)) 100%)",
        }}
      >
        <div
          ref={trackRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: trackW,
            height: stageH,
            willChange: "transform",
          }}
        >
          <svg
            width={trackW}
            height={stageH}
            viewBox={`0 0 ${trackW} ${stageH}`}
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
          >
            <path d={ropePath} fill="none" stroke="rgba(20,14,8,.18)" strokeWidth={3} transform="translate(0 3)" />
            <path d={ropePath} fill="none" stroke={cfg.lineColor} strokeWidth={2.4} strokeLinecap="round" />
          </svg>

          {items.map((item, i) => {
            const anchor = anchors[i];
            return (
              <div
                key={item.src}
                ref={(el) => {
                  printRefs.current[i] = el;
                }}
                style={{
                  position: "absolute",
                  left: anchor.x - itemW / 2,
                  top: anchor.y - 2,
                  width: itemW,
                  height: itemH,
                  transformOrigin: "50% 0%",
                  willChange: "transform",
                  zIndex: 2,
                }}
              >
                <button
                  type="button"
                  data-print={i}
                  aria-label={`View ${isApparel ? "apparel" : "flyer"}: ${item.alt}`}
                  onClick={(e) => {
                    if (e.detail === 0) setActive(i);
                  }}
                  className={
                    isApparel
                      ? "group block h-full w-full cursor-grab border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-brand active:cursor-grabbing"
                      : "group block h-full w-full cursor-grab border-0 bg-white p-0 shadow-[0_18px_30px_-18px_rgba(20,14,8,.55),0_6px_12px_-6px_rgba(20,14,8,.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-brand active:cursor-grabbing"
                  }
                  style={{ borderRadius: CORNER_RADIUS }}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={itemW}
                    height={itemH}
                    draggable={false}
                    className={
                      isApparel
                        ? "pointer-events-none block h-full w-full select-none object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                        : "pointer-events-none block h-full w-full select-none object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    }
                    style={
                      isApparel
                        ? { filter: "drop-shadow(0 16px 12px rgba(20,14,8,.32)) drop-shadow(0 3px 3px rgba(20,14,8,.22))" }
                        : undefined
                    }
                  />
                </button>
                <span
                  aria-hidden="true"
                  style={{
                    ...pegStyle,
                    top: isApparel ? -13 : -15,
                    height: isApparel ? 30 : 34,
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <span className="mono-label rounded-full border border-border bg-background/75 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-subtle backdrop-blur-sm">
            {cfg.hint}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={items[active].alt}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActive(null)}
          >
            <motion.div
              className="flex max-h-full flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.img
                src={items[active].src}
                alt={items[active].alt}
                draggable={false}
                className={
                  isApparel
                    ? "max-h-[78svh] w-auto max-w-full rounded-xl object-contain drop-shadow-2xl"
                    : "max-h-[82svh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                }
                initial={{ scale: 0.94, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
              <div className="flex w-full items-center justify-between gap-6 text-white">
                <p className="text-sm font-medium">{items[active].alt}</p>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="text-sm text-white/70 transition-colors hover:text-white"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
