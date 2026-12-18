"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import GlassFolder, { type ArtPreset } from "@/components/ui/glass-folder-cards";

type File = { name: string; meta?: string; image: string; w: number; h: number };
type Folder = { label: string; art: ArtPreset; seed: number; files: File[] };

const BRANDING_FOLDERS: Folder[] = [
  {
    label: "Logos",
    art: "aurora",
    seed: 15,
    files: [
      { name: "Bareng Batho Pub & Grill", meta: "Logo mockup", image: "/images/branding/logos/bareng-batho.webp", w: 1280, h: 720 },
      { name: "Born Original", meta: "Logo mockup", image: "/images/branding/logos/born-original.webp", w: 1280, h: 720 },
      { name: "Isandlwana Vegetable Atchar", meta: "Logo mockup", image: "/images/branding/logos/isandlwana.webp", w: 1152, h: 864 },
      { name: "TRIBE", meta: "Logo mockup", image: "/images/branding/logos/tribe.webp", w: 1280, h: 720 },
      { name: "Thandis Salon", meta: "Logo mockup", image: "/images/branding/logos/thandis-salon.webp", w: 1152, h: 864 },
      { name: "The Hub Smoke House", meta: "Logo mockup", image: "/images/branding/logos/the-hub-smoke-house.webp", w: 1200, h: 896 },
      { name: "DJS United", meta: "Logo mockup", image: "/images/branding/logos/djs-united.webp", w: 1200, h: 896 },
      { name: "Zuri Lifestyle — White", meta: "Logo mockup", image: "/images/branding/logos/zuri-white.webp", w: 1200, h: 896 },
      { name: "Zuri Lifestyle", meta: "Logo mockup", image: "/images/branding/logos/zuri.webp", w: 1200, h: 896 },
    ],
  },
  {
    label: "Apparel",
    art: "verdant",
    seed: 21,
    files: [
      { name: "The Hub Smoke House Apron", meta: "Apron", image: "/images/branding/apparel/hub-apron.webp", w: 1200, h: 896 },
      { name: "Bareng Batho Sweatshirt", meta: "Crewneck", image: "/images/branding/apparel/bareng-sweatshirt.webp", w: 1200, h: 896 },
      { name: "Zuri Lifestyle Tote", meta: "Tote", image: "/images/branding/apparel/zuri-tote.webp", w: 1200, h: 896 },
      { name: "DJS United Cap", meta: "Cap", image: "/images/branding/apparel/djs-cap.webp", w: 1200, h: 896 },
      { name: "Thandis Salon Tee", meta: "T-Shirt", image: "/images/branding/apparel/thandis-tee.webp", w: 1200, h: 896 },
      { name: "Isandlwana Polo", meta: "Polo", image: "/images/branding/apparel/isandlwana-polo.webp", w: 1200, h: 896 },
    ],
  },
  {
    label: "Gazebos",
    art: "dusk",
    seed: 24,
    files: [
      { name: "Thandis Salon Gazebo", meta: "Gazebo", image: "/images/branding/thandis-salon/gazebo.webp", w: 1152, h: 864 },
      { name: "Bbalwa Organics Gazebo", meta: "Gazebo", image: "/images/branding/bbalwa-organics/gazebo.webp", w: 1200, h: 896 },
      { name: "Blackdoll Winery Gazebo", meta: "Gazebo", image: "/images/branding/blackdoll-wine/gazebo-event.webp", w: 1152, h: 864 },
    ],
  },
  {
    label: "Pull Up Banners",
    art: "aurora",
    seed: 25,
    files: [
      { name: "Blackdoll Winery Banner", meta: "Pull-Up Banner", image: "/images/branding/blackdoll-wine/pullup-banner.webp", w: 864, h: 1152 },
      { name: "Isiphile Construction Banner", meta: "Pull-Up Banner", image: "/images/branding/isiphile-construction/pullup-banner.webp", w: 1152, h: 864 },
      { name: "Bbalwa Organics Banner", meta: "Pull-Up Banner", image: "/images/branding/bbalwa-organics/pullup-banner.webp", w: 896, h: 1200 },
    ],
  },
];

const PROJECT_FOLDERS: Folder[] = [
  {
    label: "Thandis Salon",
    art: "dusk",
    seed: 14,
    files: [
      { name: "In-Salon — Front", meta: "Interior", image: "/images/branding/thandis-salon/salon-interior-1.webp", w: 1600, h: 928 },
      { name: "In-Salon — Styling", meta: "Interior", image: "/images/branding/thandis-salon/salon-interior-2.webp", w: 1600, h: 928 },
      { name: "Business Cards", meta: "Mockup", image: "/images/branding/thandis-salon/business-cards.webp", w: 1152, h: 864 },
      { name: "Event Gazebo", meta: "Mockup", image: "/images/branding/thandis-salon/gazebo.webp", w: 1152, h: 864 },
      { name: "Backdrop Wall", meta: "Mockup", image: "/images/branding/thandis-salon/backdrop-wall.webp", w: 1152, h: 864 },
      { name: "Reception Sign", meta: "Mockup", image: "/images/branding/thandis-salon/reception-sign.webp", w: 1152, h: 864 },
    ],
  },
  {
    label: "Bbalwa Organics",
    art: "verdant",
    seed: 26,
    files: [
      { name: "Gazebo — Full Setup", meta: "Mockup", image: "/images/branding/bbalwa-organics/gazebo-full.webp", w: 1254, h: 1254 },
      { name: "Gazebo — Standalone", meta: "Mockup", image: "/images/branding/bbalwa-organics/gazebo.webp", w: 1200, h: 896 },
      { name: "Table Cloth — Standalone", meta: "Mockup", image: "/images/branding/bbalwa-organics/tablecloth.webp", w: 1200, h: 896 },
      { name: "Pull-Up Banner — Standalone", meta: "Mockup", image: "/images/branding/bbalwa-organics/pullup-banner.webp", w: 896, h: 1200 },
    ],
  },
  {
    label: "Blackdoll Wine",
    art: "dusk",
    seed: 11,
    files: [
      { name: "Shiraz Bottle", meta: "Mockup", image: "/images/branding/blackdoll-wine/shiraz-bottle.webp", w: 1024, h: 1536 },
      { name: "Blush Bottle", meta: "Mockup", image: "/images/branding/blackdoll-wine/blush-bottle.webp", w: 1024, h: 1536 },
      { name: "Moscato Bottle", meta: "Mockup", image: "/images/branding/blackdoll-wine/moscato-bottle.webp", w: 864, h: 1152 },
      { name: "Business Cards", meta: "Mockup", image: "/images/branding/blackdoll-wine/business-cards.webp", w: 1152, h: 864 },
      { name: "Pull-Up Banner", meta: "Mockup", image: "/images/branding/blackdoll-wine/pullup-banner.webp", w: 864, h: 1152 },
      { name: "Gazebo & Table", meta: "Mockup", image: "/images/branding/blackdoll-wine/gazebo-event.webp", w: 1152, h: 864 },
    ],
  },
  {
    label: "Isandlwana",
    art: "verdant",
    seed: 12,
    files: [
      { name: "Range Lineup", meta: "Mockup", image: "/images/branding/isandlwana/range-lineup.webp", w: 1152, h: 864 },
      { name: "250g Jar", meta: "Mockup", image: "/images/branding/isandlwana/jar-250g.webp", w: 864, h: 1152 },
      { name: "1kg Tub", meta: "Mockup", image: "/images/branding/isandlwana/tub-1kg.webp", w: 864, h: 1152 },
    ],
  },
  {
    label: "Isiphile Construction",
    art: "aurora",
    seed: 13,
    files: [
      { name: "Signboard", meta: "Mockup", image: "/images/branding/isiphile-construction/signboard.webp", w: 1152, h: 864 },
      { name: "Flyer", meta: "Mockup", image: "/images/branding/isiphile-construction/flyer.webp", w: 864, h: 1152 },
      { name: "Pull-Up Banner", meta: "Mockup", image: "/images/branding/isiphile-construction/pullup-banner.webp", w: 1152, h: 864 },
      { name: "Branded Bakkie", meta: "Mockup", image: "/images/branding/isiphile-construction/branded-bakkie.webp", w: 1152, h: 864 },
    ],
  },
  {
    label: "Play With Other Kids",
    art: "dusk",
    seed: 23,
    files: [
      { name: "Spaceman Hoodie", meta: "Hoodie", image: "/images/branding/play-with-other-kids/hoodie-spaceman.webp", w: 1000, h: 1000 },
      { name: "Love Controllers Hoodie", meta: "Hoodie", image: "/images/branding/play-with-other-kids/hoodie-love.webp", w: 1000, h: 1000 },
      { name: "Hand Hoodie", meta: "Hoodie", image: "/images/branding/play-with-other-kids/hoodie-hand.webp", w: 1000, h: 1000 },
      { name: "Ludo King Hoodie", meta: "Hoodie", image: "/images/branding/play-with-other-kids/hoodie-ludo.webp", w: 1000, h: 1000 },
      { name: "Spaceman Sweatshirt", meta: "Sweatshirt", image: "/images/branding/play-with-other-kids/sweater-spaceman.webp", w: 1000, h: 1000 },
      { name: "Love Controllers Sweatshirt", meta: "Sweatshirt", image: "/images/branding/play-with-other-kids/sweater-love.webp", w: 1000, h: 1000 },
      { name: "Hand T-Shirt", meta: "T-Shirt", image: "/images/branding/play-with-other-kids/tshirt-hand.webp", w: 1500, h: 1406 },
      { name: "Love Controllers T-Shirt", meta: "T-Shirt", image: "/images/branding/play-with-other-kids/tshirt-love.webp", w: 1500, h: 1406 },
    ],
  },
  {
    label: "TRIBE",
    art: "ember",
    seed: 22,
    files: [
      { name: "Leopard Crest Polo", meta: "Polo", image: "/images/branding/tribe/polo-leopard-crest.webp", w: 1500, h: 1500 },
      { name: "Pattern Polo — Black", meta: "Polo", image: "/images/branding/tribe/polo-pattern-black.webp", w: 1500, h: 1500 },
      { name: "Tholo Polo — Blue", meta: "Polo", image: "/images/branding/tribe/polo-tholo-blue.webp", w: 1500, h: 1500 },
      { name: "Tholo Polo — Charcoal", meta: "Polo", image: "/images/branding/tribe/polo-tholo-charcoal.webp", w: 1500, h: 1500 },
      { name: "Geometric Polo — Cream", meta: "Polo", image: "/images/branding/tribe/polo-geometric-cream.webp", w: 1500, h: 1500 },
      { name: "Ndebele Tee — Navy", meta: "T-Shirt", image: "/images/branding/tribe/tee-ndebele-navy.webp", w: 1500, h: 1500 },
      { name: "Ndebele Tee — White", meta: "T-Shirt", image: "/images/branding/tribe/tee-ndebele-white.webp", w: 1500, h: 1500 },
      { name: "Zulu Pattern Tee", meta: "T-Shirt", image: "/images/branding/tribe/tee-zulu-pattern.webp", w: 1500, h: 1500 },
    ],
  },
];

type ActiveMockup = { folder: number; file: number; rect: DOMRect };

function FolderGroup({ folders, idPrefix }: { folders: Folder[]; idPrefix: string }) {
  const [active, setActive] = useState<ActiveMockup | null>(null);
  const sourceRef = useRef<Element | null>(null);

  return (
    <>
      {folders.map((folder, folderIndex) => (
        <div
          key={folder.label}
          onClickCapture={(e) => {
            sourceRef.current = (e.target as Element).closest(".gf-sheet");
          }}
        >
          <GlassFolder
            label={folder.label}
            meta={`${folder.files.length} ${folder.files.length === 1 ? "mockup" : "mockups"}`}
            art={folder.art}
            seed={folder.seed}
            action="none"
            width={320}
            files={folder.files}
            onFileSelect={(_, index) => {
              const rect = sourceRef.current?.getBoundingClientRect();
              if (rect) setActive({ folder: folderIndex, file: index, rect });
            }}
          />
        </div>
      ))}
      <AnimatePresence>
        {active && (
          <MockupLightbox
            key={`${idPrefix}-${active.folder}-${active.file}`}
            file={folders[active.folder].files[active.file]}
            from={active.rect}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export function BrandingFolders() {
  return <FolderGroup folders={BRANDING_FOLDERS} idPrefix="branding" />;
}

export function ProjectFolders() {
  return <FolderGroup folders={PROJECT_FOLDERS} idPrefix="projects" />;
}

function MockupLightbox({ file, from, onClose }: { file: File; from: DOMRect; onClose: () => void }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [flip, setFlip] = useState<{ x: number; y: number; scale: number } | null>(null);

  const measure = () => {
    const el = imgRef.current;
    if (!el) return;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height) return;
    setFlip({
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: from.width / to.width,
    });
  };

  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={file.name}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      onClick={onClose}
    >
      <div className="flex max-h-full flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
        {flip ? (
          <motion.img
            src={file.image}
            alt={file.name}
            width={file.w}
            height={file.h}
            draggable={false}
            className="max-h-[82svh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            initial={{ x: flip.x, y: flip.y, scale: flip.scale, opacity: 0.45 }}
            animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            exit={{ x: flip.x, y: flip.y, scale: flip.scale, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30, mass: 0.8 }}
          />
        ) : (
          <img
            ref={imgRef}
            src={file.image}
            alt=""
            width={file.w}
            height={file.h}
            onLoad={measure}
            className="invisible max-h-[82svh] w-auto max-w-full rounded-xl object-contain"
          />
        )}
        <div className="flex w-full items-center justify-between gap-6 text-white">
          <p className="text-sm font-medium">{file.name}</p>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-white/70 transition-colors hover:text-white"
          >
            Close
          </button>
        </div>
      </div>
    </motion.div>
  );
}
