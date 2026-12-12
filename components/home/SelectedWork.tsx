"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Kicker } from "@/components/ui/Kicker";
import { ThemeProjectImage } from "@/components/ui/ThemeProjectImage";
import { AutomationSystemArtwork } from "@/components/motion/AutomationSystemArtwork";
import { PointerShift } from "@/components/motion/Pointer";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { EASE, VIEWPORT } from "@/lib/motion";

/**
 * Concept artboards shown on the homepage. These are representative
 * design directions, not client work — the shipped projects live on
 * /work. Keeping them separate stops concept visuals reading as real
 * case studies.
 */
type Concept = {
  id: string;
  title: string;
  category: string;
  description: string;
  href: string;
  cta: string;
  image?: string;
  artwork?: boolean;
  /** Portrait app screens. Rendered as a phone row, theme-aware. */
  mobile?: string[];
  /** Defaults to "Concept"; live client work says so. */
  tag?: string;
};

const concepts: Concept[] = [
  {
    id: "ai-automation-system",
    title: "AI Workflow Automation",
    category: "Intelligence · Automation",
    description:
      "A connected automation flow — enquiry, CRM, email and team notification working as one system.",
    artwork: true,
    href: "/business-automation",
    cta: "Explore Business Automation",
  },
  {
    id: "brand-identity-platform",
    title: "Brand Identity & Digital Platform",
    category: "Design · Digital",
    description:
      "A complete brand system and website — logo, typography, colour and layout working as one identity.",
    image: "/images/projects/brand-identity-website.svg",
    href: "/work",
    cta: "See Real Work",
  },
  {
    id: "ecommerce-platform",
    title: "E-commerce Experience",
    category: "Digital · Commerce",
    description:
      "A focused storefront built for speed and sales: clear product presentation, fast checkout, inventory that keeps up.",
    image: "/images/projects/ecommerce-platform.svg",
    href: "/work",
    cta: "See Real Work",
  },
  {
    id: "mobile-app-pwa",
    title: "Mobile App & PWA",
    category: "Digital · Mobile",
    description:
      "An installable app experience — home, catalogue, booking and offline content — one build that opens full screen on any device, even without a signal.",
    image: "/images/projects/mobile-app-pwa.svg",
    href: "/services#digital",
    cta: "Explore Digital Services",
  },
  {
    id: "mgiftana-pwa",
    title: "Mgiftana PWA",
    category: "Digital · PWA",
    description:
      "Mgiftana's live installable app — dining, detailing and events in one home-screen experience carrying the brand from website to phone.",
    mobile: [
      "/images/projects/mgiftana-app-home.webp",
      "/images/projects/mgiftana-app-menu.webp",
      "/images/projects/mgiftana-app-wash.webp",
      "/images/projects/mgiftana-app-book.webp",
    ],
    href: "/work/mgiftana",
    cta: "View Case Study",
    tag: "Live PWA",
  },
  {
    id: "crm-platform",
    title: "CRM Dashboard Platform",
    category: "Digital · Intelligence",
    description:
      "A custom CRM with data visualisation, customer insight and automated lead handling in one workspace.",
    image: "/images/projects/crm-dashboard.svg",
    href: "/work",
    cta: "See Real Work",
  },
];

/**
 * LEVEL 2 — the gallery.
 *
 * The work is the subject, so the motion stays out of its way: each
 * frame wipes open once as it enters, then sits still. On a pointer
 * device the artwork drifts a few pixels inside its frame, which reads
 * as depth without moving the composition.
 */
export function SelectedWork() {
  return (
    <section className="section-spacing container-padding bg-background">
      <div className="mx-auto max-w-[1600px]">
        {/* Section Header — label left, action right */}
        <Reveal
          className="mb-14 flex flex-col gap-6 border-b border-border pb-6 md:mb-20 md:flex-row md:items-end md:justify-between"
          distance={16}
        >
          <div>
            <Kicker className="mb-4">Concept &amp; Live Work</Kicker>
            <h2 className="display-lg mb-4 text-3xl md:text-4xl lg:text-5xl">
              Design directions we build from.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted md:text-base">
              Representative concepts plus a live installable app. More client
              projects are on the work page.
            </p>
          </div>
          <Link
            href="/work"
            className="mono-label group inline-flex items-center gap-2 text-muted transition-colors duration-200 hover:text-accent-brand"
          >
            <span className="relative">
              View Real Work
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent-brand transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              className="transition-transform duration-200 ease-out group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              <path
                d="M6 3L11 8L6 13"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </Reveal>

        {/* Concepts */}
        <div className="space-y-20 md:space-y-28">
          {concepts.map((concept, index) => (
            <ConceptCard key={concept.id} concept={concept} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ConceptCard({
  concept,
  index,
}: {
  concept: Concept;
  index: number;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const isEven = index % 2 === 0;

  return (
    <Reveal distance={22}>
      <Link
        href={concept.href}
        aria-label={`${concept.title} — ${concept.cta}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group block"
      >
        <div
          className={`grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 ${
            isEven ? "" : "lg:grid-flow-dense"
          }`}
        >
          {/* Product surface — framed as evidence */}
          <div
            className={`relative overflow-hidden rounded-[8px] bg-surface-raised hairline card-hover lg:col-span-7 ${
              isEven ? "" : "lg:col-start-6"
            }`}
          >
            <div className="relative aspect-[16/10]">
              <PointerShift className="absolute inset-0" strength={10}>
                <motion.div
                  className="relative h-full w-full"
                  animate={{ scale: isHovered ? 1.03 : 1 }}
                  transition={{ duration: 0.45, ease: EASE.out }}
                >
                  {concept.mobile ? (
                    <div className="absolute inset-0 grid grid-cols-4 place-items-center gap-2 p-4 sm:gap-3 sm:p-6">
                      {concept.mobile.map((src) => (
                        <div
                          key={src}
                          className="relative aspect-[390/844] w-full overflow-hidden rounded-[12px] bg-surface hairline"
                        >
                          <ThemeProjectImage
                            src={src}
                            alt={`${concept.title} app screen`}
                            sizes="(max-width: 768px) 20vw, 200px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ) : concept.artwork ? (
                    <AutomationSystemArtwork className="h-full w-full" />
                  ) : concept.image ? (
                    <ThemeProjectImage
                      src={concept.image}
                      alt={`${concept.title} — concept design direction`}
                      className="object-contain p-6"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 50vw"
                    />
                  ) : null}
                </motion.div>
              </PointerShift>

              {/* Tag — keeps concepts from reading as client work, and live
                  client work from reading as a concept. */}
              <span className="mono-label absolute left-4 top-4 rounded-full bg-background/85 px-3 py-1 text-subtle backdrop-blur">
                {concept.tag ?? "Concept"}
              </span>

              {/* Curtain that wipes the frame open once, on entry */}
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 origin-top bg-background"
                initial={{ scaleY: 1 }}
                whileInView={{ scaleY: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.85, ease: EASE.inOut, delay: 0.05 }}
              />
            </div>
          </div>

          {/* Content */}
          <RevealGroup
            stagger={0.06}
            className={`space-y-5 lg:col-span-5 ${
              isEven ? "" : "lg:col-start-1 lg:row-start-1"
            }`}
          >
            <RevealItem>
              <p className="mono-label mb-3 text-subtle">{concept.category}</p>
              <h3 className="display-lg mb-3 text-2xl transition-colors duration-300 group-hover:text-accent-brand md:text-3xl lg:text-4xl">
                {concept.title}
              </h3>
            </RevealItem>

            <RevealItem>
              <p className="text-sm leading-relaxed text-muted md:text-base">
                {concept.description}
              </p>
            </RevealItem>

            <RevealItem>
              <span className="mono-label inline-flex items-center gap-2 text-foreground transition-colors duration-200 group-hover:text-accent-brand">
                <span>{concept.cta}</span>
                <motion.svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  animate={isHovered ? { x: 3 } : { x: 0 }}
                  transition={{ duration: 0.25 }}
                  aria-hidden="true"
                >
                  <path
                    d="M3 8H13M13 8L9 4M13 8L9 12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.svg>
              </span>
            </RevealItem>
          </RevealGroup>
        </div>
      </Link>
    </Reveal>
  );
}
