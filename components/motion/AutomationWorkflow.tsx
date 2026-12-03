"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useInView } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  Database,
  FileText,
  Mail,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE } from "@/lib/motion";

/**
 * BUSINESS AUTOMATION — a bespoke animated illustration.
 *
 * One enquiry flows through a six-stage system. A single interval advances
 * an integer; everything visual is a stroke/colour/opacity transition on
 * already-painted SVG. The interval only runs while the visual is on
 * screen and never starts under reduced motion, which renders the
 * completed system statically instead.
 *
 * The graph is drawn once per layout (desktop horizontal, mobile vertical)
 * so it scales with its container and keeps its proportions. The hidden
 * layout is display:none, so its animations do not run.
 */

export type WorkflowStage = { label: string; icon: LucideIcon };

const STAGES: WorkflowStage[] = [
  { label: "New enquiry", icon: UserPlus },
  { label: "Capture lead", icon: FileText },
  { label: "CRM", icon: Database },
  { label: "Automated email", icon: Mail },
  { label: "Team notification", icon: Bell },
  { label: "Completed", icon: CheckCircle2 },
];

const DEFAULT_ARIA_LABEL =
  "Animated business automation workflow: a new enquiry is captured as a lead, saved to the CRM, then triggers an automated email and a team notification before completing.";

/** Which animation step draws each edge. Indices match STAGES. */
const EDGE_STEP = [1, 2, 3, 4, 5, 5];

type Layout = {
  id: string;
  viewBox: string;
  nodes: { x: number; y: number }[];
  edges: string[];
  radius: number;
  iconSize: number;
  labelOffset: number;
  labelSize: number;
  labelHalo: number;
};

const DESKTOP: Layout = {
  id: "aw-d",
  viewBox: "0 0 1100 560",
  nodes: [
    { x: 120, y: 280 },
    { x: 300, y: 280 },
    { x: 480, y: 280 },
    { x: 700, y: 150 },
    { x: 700, y: 410 },
    { x: 900, y: 280 },
  ],
  edges: [
    "M120 280 L300 280",
    "M300 280 L480 280",
    "M480 280 C560 280 620 150 700 150",
    "M480 280 C560 280 620 410 700 410",
    "M700 410 C780 410 820 280 900 280",
    "M700 150 C780 150 820 280 900 280",
  ],
  radius: 40,
  iconSize: 34,
  labelOffset: 64,
  labelSize: 13,
  labelHalo: 4,
};

const MOBILE: Layout = {
  id: "aw-m",
  viewBox: "0 0 360 640",
  nodes: [
    { x: 180, y: 70 },
    { x: 180, y: 175 },
    { x: 180, y: 280 },
    { x: 95, y: 405 },
    { x: 265, y: 405 },
    { x: 180, y: 555 },
  ],
  edges: [
    "M180 70 L180 175",
    "M180 175 L180 280",
    "M180 280 C95 305 95 355 95 405",
    "M180 280 C265 305 265 355 265 405",
    "M265 405 C265 495 230 525 180 555",
    "M95 405 C95 495 130 525 180 555",
  ],
  radius: 26,
  iconSize: 22,
  labelOffset: 50,
  labelSize: 13,
  labelHalo: 4,
};

/**
 * One shared timeline. Each entry is the duration of a phase, in ms:
 *   0 idle / reset, 1 enquiry, 2 capture, 3 CRM, 4 email, 5 notification,
 *   6 completed hold.
 * An edge draws for exactly the phase it belongs to, so it reaches the
 * destination node at the moment that node activates.
 */
const PHASE_MS = [600, 800, 800, 750, 700, 750, 1200];
const STEP_COUNT = PHASE_MS.length;
const FINAL_STEP = STEP_COUNT - 1;

/* Reduced motion is read through useSyncExternalStore so the server and the
   first client render agree (both "off"); the real preference arrives after
   hydration. useReducedMotion() returns true during hydration on some
   browsers, which would mismatch the static server frame. */
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getReducedMotion = () => window.matchMedia(REDUCE_QUERY).matches;
const getReducedMotionOnServer = () => false;

export function AutomationWorkflow({
  className,
  stages = STAGES,
  ariaLabel = DEFAULT_ARIA_LABEL,
}: {
  className?: string;
  stages?: WorkflowStage[];
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-12% 0px -12% 0px" });
  const reduce = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getReducedMotionOnServer
  );
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const timer = window.setTimeout(() => {
      setStep((current) => (current + 1) % STEP_COUNT);
    }, PHASE_MS[step]);
    return () => window.clearTimeout(timer);
  }, [inView, reduce, step]);

  const current = reduce ? FINAL_STEP : step;

  return (
    <div
      ref={ref}
      data-step={current}
      className={cn(
        "relative isolate overflow-hidden rounded-[12px] border border-border bg-surface",
        "[--aw-glow:0.07] [--aw-glow-2:0.03] dark:[--aw-glow:0.14] dark:[--aw-glow-2:0.07]",
        className
      )}
    >
      {/* Ambient light + technical dot field — restrained, never loads the graph */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 80% at 64% 36%, rgb(var(--color-brand-orange) / var(--aw-glow)), transparent 66%), radial-gradient(55% 60% at 14% 88%, rgb(var(--color-brand-orange) / var(--aw-glow-2)), transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 dark:opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgb(var(--color-foreground) / 0.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(78% 78% at 50% 50%, black, transparent 76%)",
          WebkitMaskImage:
            "radial-gradient(78% 78% at 50% 50%, black, transparent 76%)",
        }}
      />

      <div className="relative px-3 py-8 sm:px-8 sm:py-10">
        <div role="img" aria-label={ariaLabel}>
          <WorkflowGraph
            layout={DESKTOP}
            stages={stages}
            step={current}
            reduce={!!reduce}
            className="hidden md:block"
          />
          <WorkflowGraph
            layout={MOBILE}
            stages={stages}
            step={current}
            reduce={!!reduce}
            className="md:hidden"
          />
        </div>
      </div>
    </div>
  );
}

function WorkflowGraph({
  layout,
  stages,
  step,
  reduce,
  className,
}: {
  layout: Layout;
  stages: WorkflowStage[];
  step: number;
  reduce: boolean;
  className?: string;
}) {
  const { id, viewBox, nodes, edges, radius, iconSize, labelOffset, labelSize, labelHalo } =
    layout;

  const active =
    step >= 1 && step <= FINAL_STEP ? step - 1 : -1;

  const nodeState = (index: number) => {
    if (index < active) return "done";
    if (index === active) return "active";
    return "idle";
  };

  return (
    <svg
      viewBox={viewBox}
      className={cn("h-auto w-full", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-node`} cx="50%" cy="32%" r="78%">
          <stop offset="0" stopColor="rgb(var(--color-surface-raised))" />
          <stop offset="1" stopColor="rgb(var(--color-surface-raised))" />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop
            offset="0"
            stopColor="rgb(var(--color-brand-orange))"
            stopOpacity="0.5"
          />
          <stop
            offset="0.55"
            stopColor="rgb(var(--color-brand-orange))"
            stopOpacity="0.14"
          />
          <stop
            offset="1"
            stopColor="rgb(var(--color-brand-orange))"
            stopOpacity="0"
          />
        </radialGradient>
        <filter
          id={`${id}-glow`}
          filterUnits="userSpaceOnUse"
          x="-200"
          y="-200"
          width="2000"
          height="2000"
        >
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Connections — a faint rail carrying the drawn progress line */}
      {edges.map((d, index) => {
        const drawing = step === EDGE_STEP[index];
        const drawn = step > EDGE_STEP[index];

        return (
          <g key={index}>
            <path
              d={d}
              fill="none"
              stroke="rgb(var(--color-foreground) / 0.12)"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            <motion.path
              d={d}
              fill="none"
              stroke="rgb(var(--color-brand-orange))"
              strokeWidth={2}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              initial={false}
              animate={{ strokeDashoffset: drawing || drawn ? 0 : 1 }}
              transition={{
                duration: PHASE_MS[step] / 1000,
                ease: EASE.inOut,
              }}
              style={{ filter: `url(#${id}-glow)` }}
            />
          </g>
        );
      })}

      {/* Nodes */}
      {nodes.map((node, index) => {
        const state = nodeState(index);
        const isActive = state === "active";
        const isDone = state === "done";
        const Stage = stages[index] ?? STAGES[index];
        const Icon = Stage.icon;
        const tint =
          isActive || isDone
            ? "rgb(var(--color-accent-brand))"
            : "rgb(var(--color-subtle))";

        return (
          <g key={Stage.label}>
            {/* Ambient glow behind the live node */}
            <motion.circle
              cx={node.x}
              cy={node.y}
              r={radius * 1.55}
              fill={`url(#${id}-halo)`}
              initial={false}
              animate={{ opacity: isActive ? 1 : isDone ? 0.3 : 0 }}
              transition={{ duration: 0.4, ease: EASE.out }}
            />

            {/* Completion ripple */}
            {index === 5 && step === 6 && !reduce && (
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={radius}
                fill="none"
                stroke="rgb(var(--color-brand-orange))"
                strokeWidth={2}
                initial={{ r: radius, opacity: 0.85 }}
                animate={{ r: radius + 46, opacity: 0 }}
                transition={{ duration: 1.1, ease: EASE.out }}
              />
            )}

            <circle
              cx={node.x}
              cy={node.y}
              r={radius}
              fill={`url(#${id}-node)`}
              stroke={
                isActive
                  ? "rgb(var(--color-accent-brand))"
                  : isDone
                    ? "rgb(var(--color-accent-brand) / 0.4)"
                    : "rgb(var(--color-border))"
              }
              strokeWidth={isActive ? 1.6 : 1}
              style={{
                transition: "stroke 250ms ease, filter 250ms ease",
                filter: isActive ? `url(#${id}-glow)` : undefined,
              }}
            />

            {/* CRM stage: a record-saving arc, once */}
            {index === 2 && step === 3 && !reduce && (
              <g transform={`rotate(-90 ${node.x} ${node.y})`}>
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={radius + 7}
                  fill="none"
                  stroke="rgb(var(--color-brand-orange))"
                  strokeWidth={2}
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, ease: EASE.inOut }}
                />
              </g>
            )}

            <Icon
              x={node.x - iconSize / 2}
              y={node.y - iconSize / 2}
              size={iconSize}
              color={tint}
              strokeWidth={1.5}
              style={{
                transition: "color 300ms ease",
                filter: isActive ? `url(#${id}-glow)` : undefined,
              }}
            />

            {/* Label — halo stroke keeps it legible where a line passes behind */}
            <text
              x={node.x}
              y={node.y + labelOffset}
              textAnchor="middle"
              className="font-sans"
              fontSize={labelSize}
              fontWeight={isActive ? 600 : 500}
              letterSpacing="0.01em"
              fill={
                isActive
                  ? "rgb(var(--color-foreground))"
                  : isDone
                    ? "rgb(var(--color-foreground) / 0.72)"
                    : "rgb(var(--color-muted))"
              }
              paintOrder="stroke"
              stroke="rgb(var(--color-surface))"
              strokeWidth={labelHalo}
              strokeLinejoin="round"
              style={{ transition: "fill 300ms ease" }}
            >
              {Stage.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
