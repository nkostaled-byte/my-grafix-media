"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import GlassFolder, { type ArtPreset } from "@/components/ui/glass-folder-cards";
import { GenieCanvas } from "@/components/work/GenieCanvas";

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
      { name: "Shiraz Bottle", meta: "Mockup", image: "/images/branding/blackdoll-wine/shiraz-bottle-v3.webp", w: 1792, h: 2400 },
      { name: "Moscato Bottle", meta: "Mockup", image: "/images/branding/blackdoll-wine/moscato-bottle-v3.webp", w: 896, h: 1200 },
      { name: "Merlot Bottle", meta: "Mockup", image: "/images/branding/blackdoll-wine/merlot-bottle-v3.webp", w: 896, h: 1200 },
      { name: "Cabernet Sauvignon", meta: "Mockup", image: "/images/branding/blackdoll-wine/cabernet-bottle-v3.webp", w: 896, h: 1200 },
      { name: "Sweet Rosé", meta: "Mockup", image: "/images/branding/blackdoll-wine/sweet-rose-bottle-v3.webp", w: 1792, h: 2400 },
      { name: "Wine Range", meta: "Mockup", image: "/images/branding/blackdoll-wine/wine-range-v3.webp", w: 2400, h: 1340 },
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
  const folderRefs = useRef<(HTMLDivElement | null)[]>([]);

  const stepActive = useCallback(
    (direction: 1 | -1) => {
      setActive((previous) => {
        if (!previous) return previous;
        const files = folders[previous.folder].files;
        if (files.length < 2) return previous;
        const nextFile = (previous.file + direction + files.length) % files.length;
        const root = folderRefs.current[previous.folder];
        const sheets = root ? Array.from(root.querySelectorAll(".gf-sheet")) : [];
        const fileName = files[nextFile].name;
        const sheet =
          sheets.find(
            (element) =>
              element.querySelector(".gf-sheet-name")?.textContent === fileName,
          ) ?? sheets[nextFile];
        const art = sheet?.querySelector(".gf-sheet-art") ?? sheet;
        const rect = art?.getBoundingClientRect();
        return {
          ...previous,
          file: nextFile,
          rect: rect && rect.width ? rect : previous.rect,
        };
      });
    },
    [folders],
  );

  return (
    <>
      {folders.map((folder, folderIndex) => (
        <div
          key={folder.label}
          ref={(node) => {
            folderRefs.current[folderIndex] = node;
          }}
          onClickCapture={(e) => {
            const sheet = (e.target as Element).closest(".gf-sheet");
            sourceRef.current =
              sheet?.querySelector(".gf-sheet-art") ?? sheet;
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
      {active && (
        <MockupLightbox
          key={`${idPrefix}-${active.folder}`}
          file={folders[active.folder].files[active.file]}
          from={active.rect}
          index={active.file}
          count={folders[active.folder].files.length}
          onNavigate={stepActive}
          onClose={() => setActive(null)}
        />
      )}
    </>
  );
}

export function BrandingFolders() {
  return <FolderGroup folders={BRANDING_FOLDERS} idPrefix="branding" />;
}

export function ProjectFolders() {
  return <FolderGroup folders={PROJECT_FOLDERS} idPrefix="projects" />;
}

function MockupLightbox({
  file,
  from,
  index,
  count,
  onNavigate,
  onClose,
}: {
  file: File;
  from: DOMRect;
  index: number;
  count: number;
  onNavigate: (direction: 1 | -1) => void;
  onClose: () => void;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [target, setTarget] = useState<DOMRect | null>(null);
  const [closingFrom, setClosingFrom] = useState<DOMRect | null>(null);
  const [phase, setPhase] = useState<"opening" | "idle" | "closing">("opening");
  const [backdropVisible, setBackdropVisible] = useState(false);
  const [slide, setSlide] = useState(0);
  const wheelAccum = useRef(0);
  const wheelLock = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const lastSwipeAt = useRef(0);

  const measureTarget = useCallback(() => {
    const el = imgRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setTarget((previous) => previous ?? rect);
  }, []);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    const observer = new ResizeObserver(measureTarget);
    observer.observe(el);
    window.addEventListener("resize", measureTarget);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureTarget);
    };
  }, [measureTarget]);

  const stepImage = useCallback(
    (direction: 1 | -1) => {
      if (phase !== "idle" || count < 2) return;
      setSlide(direction);
      onNavigate(direction);
    },
    [count, onNavigate, phase],
  );

  const handleClose = useCallback(() => {
    if (phase !== "idle") {
      if (phase === "opening" && !target) onClose();
      return;
    }
    const rect = imgRef.current?.getBoundingClientRect();
    const start = rect && rect.width && rect.height ? rect : target;
    if (!start) {
      onClose();
      return;
    }
    setClosingFrom(start);
    setBackdropVisible(false);
    setPhase("closing");
  }, [onClose, phase, target]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        stepImage(1);
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        stepImage(-1);
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [handleClose, stepImage]);

  useEffect(() => {
    if (phase !== "idle" || count < 2) return;
    wheelAccum.current = 0;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const now = performance.now();
      if (now - wheelLock.current < 320) {
        wheelAccum.current = 0;
        return;
      }
      const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX;
      wheelAccum.current += delta;
      if (Math.abs(wheelAccum.current) < 24) return;
      const direction: 1 | -1 = wheelAccum.current > 0 ? 1 : -1;
      wheelAccum.current = 0;
      wheelLock.current = now;
      stepImage(direction);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [count, phase, stepImage]);

  const onTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || phase !== "idle" || count < 2) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 48) return;
    lastSwipeAt.current = performance.now();
    const forward = Math.abs(dx) >= Math.abs(dy) ? dx < 0 : dy < 0;
    stepImage(forward ? 1 : -1);
  };

  const settled = phase === "idle";
  const showBackdrop = backdropVisible && phase !== "closing";
  const showNav = count > 1 && settled;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={file.name}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={() => {
        if (performance.now() - lastSwipeAt.current < 350) return;
        handleClose();
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${
          showBackdrop ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className="relative z-10 flex max-h-full flex-col items-center gap-3"
        onClick={(event) => event.stopPropagation()}
      >
        <img
          ref={imgRef}
          key={file.image}
          src={file.image}
          alt={file.name}
          width={file.w}
          height={file.h}
          draggable={false}
          onLoad={measureTarget}
          style={{ "--mockup-from": `${slide * 32}px` } as CSSProperties}
          className={`mockup-swap max-h-[82svh] w-auto max-w-full rounded-xl object-contain shadow-2xl transition-opacity duration-150 ${
            settled ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`flex w-full items-center justify-between gap-6 text-white transition-opacity duration-200 ${
            settled ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <p className="min-w-0 truncate text-sm font-medium">{file.name}</p>
          <div className="flex shrink-0 items-center gap-4">
            {count > 1 && (
              <span className="mono-label text-white/55">
                {index + 1} / {count}
              </span>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer text-sm text-white/70 transition-colors hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {showNav && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={(event) => {
              event.stopPropagation();
              stepImage(-1);
            }}
            className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:left-6"
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={(event) => {
              event.stopPropagation();
              stepImage(1);
            }}
            className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:right-6"
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </>
      )}

      {target && phase === "opening" && (
        <GenieCanvas
          src={file.image}
          from={from}
          to={target}
          duration={620}
          onStart={() => setBackdropVisible(true)}
          onDone={() => {
            setBackdropVisible(true);
            setPhase("idle");
          }}
        />
      )}
      {phase === "closing" && closingFrom && (
        <GenieCanvas
          src={file.image}
          from={closingFrom}
          to={from}
          duration={520}
          fadeOut
          onDone={onClose}
        />
      )}
    </div>
  );
}
