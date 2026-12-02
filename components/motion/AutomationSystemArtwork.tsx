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

/**
 * HOMEPAGE ARTWORK — the automation system as a connected flow.
 *
 * A static frame of the same visual language as AutomationWorkflow: circular
 * nodes, a central hub, a branch, orange active paths and glowing junctions.
 * Colours come from the site's semantic tokens, so it follows the light/dark
 * theme immediately. The only motion is a faint pulse on the branch junctions,
 * which the global reduced-motion rule disables.
 */

const SURFACE = "rgb(var(--color-surface))";
const NODE = "rgb(var(--color-surface-raised))";
const BORDER = "rgb(var(--color-border))";
const INK = "rgb(var(--color-foreground))";
const MUTED = "rgb(var(--color-muted))";
const ACCENT = "rgb(var(--color-accent-brand))";
const ORANGE = "rgb(var(--color-brand-orange))";

type ArtNode = {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
  icon: LucideIcon;
  hub?: boolean;
};

const NODES: ArtNode[] = [
  { id: "enquiry", x: 350, y: 500, r: 66, label: "New enquiry", icon: UserPlus },
  { id: "capture", x: 560, y: 500, r: 66, label: "Capture lead", icon: FileText },
  { id: "crm", x: 800, y: 500, r: 84, label: "CRM", icon: Database, hub: true },
  { id: "email", x: 1060, y: 330, r: 66, label: "Automated email", icon: Mail },
  { id: "notify", x: 1060, y: 670, r: 66, label: "Team notification", icon: Bell },
  { id: "done", x: 1300, y: 500, r: 66, label: "Completed", icon: CheckCircle2 },
];

const EDGES = [
  "M350 500 L560 500",
  "M560 500 L800 500",
  "M800 500 C900 500 960 330 1060 330",
  "M800 500 C900 500 960 670 1060 670",
  "M1060 670 C1170 670 1200 500 1300 500",
  "M1060 330 C1170 330 1200 500 1300 500",
];

const JUNCTIONS = [
  { x: 930, y: 415 },
  { x: 930, y: 585 },
  { x: 1184, y: 415 },
  { x: 1184, y: 585 },
];

export function AutomationSystemArtwork({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 1000"
      className={cn("h-full w-full", className)}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="aw-art-dots"
          width="44"
          height="44"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.6" fill={INK} fillOpacity="0.1" />
        </pattern>
        <radialGradient id="aw-art-fade">
          <stop offset="0" stopColor="white" stopOpacity="0.9" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="aw-art-mask">
          <rect width="1600" height="1000" fill="url(#aw-art-fade)" />
        </mask>
        <radialGradient id="aw-art-ambient" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={ORANGE} stopOpacity="0.12" />
          <stop offset="1" stopColor={ORANGE} stopOpacity="0" />
        </radialGradient>
        <filter
          id="aw-art-glow"
          filterUnits="userSpaceOnUse"
          x="-200"
          y="-200"
          width="2000"
          height="1400"
        >
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="1600" height="1000" fill={SURFACE} />
      <rect width="1600" height="1000" fill="url(#aw-art-ambient)" />
      <rect
        width="1600"
        height="1000"
        fill="url(#aw-art-dots)"
        mask="url(#aw-art-mask)"
      />

      {/* Technical structure */}
      <g fill="none" stroke={INK}>
        <circle cx="800" cy="500" r="250" strokeOpacity="0.06" />
        <circle cx="800" cy="500" r="330" strokeOpacity="0.04" />
        <path
          d="M800 210v20M800 770v20M510 500h20M1070 500h20"
          strokeOpacity="0.12"
          strokeWidth="1"
        />
      </g>

      {/* Connections */}
      {EDGES.map((d, index) => (
        <g key={index}>
          <path
            d={d}
            fill="none"
            stroke={INK}
            strokeOpacity="0.12"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke={ORANGE}
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ filter: "url(#aw-art-glow)" }}
          />
        </g>
      ))}

      {/* Glowing junctions along the branch */}
      {JUNCTIONS.map((point, index) => (
        <g key={index}>
          <circle cx={point.x} cy={point.y} r="7" fill={ORANGE} fillOpacity="0.18" />
          <circle
            cx={point.x}
            cy={point.y}
            r="3.2"
            fill={ORANGE}
            className="node-pulse"
            style={{ animationDelay: `${index * 0.55}s` }}
          />
        </g>
      ))}

      {/* Nodes */}
      {NODES.map((node, index) => {
        const Icon = node.icon;
        const isHub = Boolean(node.hub);
        const isDone = index === NODES.length - 1;
        const iconSize = isHub ? 64 : 48;

        return (
          <g key={node.id}>
            {isHub && (
              <>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.r + 24}
                  fill="none"
                  stroke={ACCENT}
                  strokeOpacity="0.16"
                  strokeWidth="2"
                />
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.r + 46}
                  fill="none"
                  stroke={ACCENT}
                  strokeOpacity="0.07"
                />
              </>
            )}
            {isDone && (
              <circle
                cx={node.x}
                cy={node.y}
                r={node.r + 16}
                fill="none"
                stroke={ACCENT}
                strokeOpacity="0.2"
                strokeWidth="2"
              />
            )}

            <circle
              cx={node.x}
              cy={node.y}
              r={node.r}
              fill={NODE}
              stroke={isHub || isDone ? ACCENT : BORDER}
              strokeWidth={isHub ? 2 : 1.5}
              style={isHub ? { filter: "url(#aw-art-glow)" } : undefined}
            />
            <Icon
              x={node.x - iconSize / 2}
              y={node.y - iconSize / 2}
              size={iconSize}
              color={ACCENT}
              strokeWidth={1.6}
              style={isHub ? { filter: "url(#aw-art-glow)" } : undefined}
            />
            <text
              x={node.x}
              y={node.y + node.r + 38}
              textAnchor="middle"
              className="font-sans hidden md:block"
              fontSize="26"
              fontWeight={isHub || isDone ? 600 : 500}
              letterSpacing="0.01em"
              fill={isHub || isDone ? INK : MUTED}
              paintOrder="stroke"
              stroke={SURFACE}
              strokeWidth="8"
              strokeLinejoin="round"
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
