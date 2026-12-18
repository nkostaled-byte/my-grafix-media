import type { Metadata } from "next";
import { CoverflowCarousel, type CoverflowSlide } from "@/components/ui/coverflow-carousel";

export const metadata: Metadata = {
  title: "Coverflow carousel preview",
  robots: { index: false, follow: false },
};

const SLIDES: CoverflowSlide[] = [
  {
    src: "/images/branding/logos/zuri.webp",
    alt: "Zuri Lifestyle embossed business cards",
    title: "Zuri Lifestyle",
    subtitle: "Business card mockup",
    meta: [
      { label: "Client", value: "Zuri Lifestyle" },
      { label: "Type", value: "Brand identity" },
    ],
  },
  {
    src: "/images/branding/bbalwa-organics/skincare-collection.webp",
    alt: "Bbalwa Organics skincare collection on marble",
    title: "Skincare Collection",
    subtitle: "Product display mockup",
    meta: [
      { label: "Client", value: "Bbalwa Organics" },
      { label: "Type", value: "Packaging" },
    ],
  },
  {
    src: "/images/branding/thandis-salon/reception-sign.webp",
    alt: "Thandis Salon logo on a reception wall",
    title: "Thandis Salon",
    subtitle: "Reception sign mockup",
    meta: [
      { label: "Client", value: "Thandis Salon" },
      { label: "Type", value: "Interior signage" },
    ],
  },
  {
    src: "/images/branding/isiphile-construction/signboard.webp",
    alt: "Isiphile Construction signboard on an office facade",
    title: "Isiphile Construction",
    subtitle: "Exterior signboard mockup",
    meta: [
      { label: "Client", value: "Isiphile Construction" },
      { label: "Type", value: "Signage" },
    ],
  },
  {
    src: "/images/branding/blackdoll-wine/business-cards.webp",
    alt: "Blackdoll Winery gold foil business cards",
    title: "Blackdoll Winery",
    subtitle: "Business card mockup",
    meta: [
      { label: "Client", value: "Blackdoll Winery" },
      { label: "Type", value: "Stationery" },
    ],
  },
  {
    src: "/images/branding/isandlwana/range-lineup.webp",
    alt: "Isandlwana Vegetable Atchar range lineup",
    title: "Isandlwana",
    subtitle: "Packaging mockup",
    meta: [
      { label: "Client", value: "Isandlwana" },
      { label: "Type", value: "Product packaging" },
    ],
  },
  {
    src: "/images/branding/logos/the-hub-smoke-house.webp",
    alt: "The Hub Smoke House illuminated signage",
    title: "The Hub Smoke House",
    subtitle: "Signage mockup",
    meta: [
      { label: "Client", value: "The Hub Smoke House" },
      { label: "Type", value: "Brand identity" },
    ],
  },
  {
    src: "/images/branding/tribe/polo-leopard-crest.webp",
    alt: "TRIBE Leopard Crest polo shirt",
    title: "Leopard Crest Polo",
    subtitle: "TRIBE apparel mockup",
    meta: [
      { label: "Client", value: "TRIBE" },
      { label: "Type", value: "Apparel design" },
    ],
  },
  {
    src: "/images/branding/logos/djs-united.webp",
    alt: "DJS United logo on a festival stage screen",
    title: "DJS United",
    subtitle: "Stage branding mockup",
    meta: [
      { label: "Client", value: "DJS United" },
      { label: "Type", value: "Event branding" },
    ],
  },
  {
    src: "/images/branding/logos/bareng-batho.webp",
    alt: "Bareng Batho pub sign at dusk",
    title: "Bareng Batho",
    subtitle: "Pub & Grill signage mockup",
    meta: [
      { label: "Client", value: "Bareng Batho" },
      { label: "Type", value: "Brand identity" },
    ],
  },
  {
    src: "/images/branding/play-with-other-kids/hoodie-spaceman.webp",
    alt: "Play With Other Kids Spaceman hoodie",
    title: "Spaceman Hoodie",
    subtitle: "Play With Other Kids",
    meta: [
      { label: "Client", value: "Play With Other Kids" },
      { label: "Type", value: "Apparel design" },
    ],
  },
  {
    src: "/images/branding/logos/zuri-white.webp",
    alt: "Zuri Lifestyle white logo on a green wine bottle label",
    title: "Zuri Lifestyle — White",
    subtitle: "Wine label mockup",
    meta: [
      { label: "Client", value: "Zuri Lifestyle" },
      { label: "Type", value: "Packaging" },
    ],
  },
];

export default function CoverflowPreviewPage() {
  return (
    <main className="container-padding bg-background pb-24 pt-32 md:pb-32">
      <div className="mx-auto max-w-[1200px]">
        <p className="kicker mb-4 text-subtle">Preview</p>
        <h1 className="display-lg mb-4 text-3xl md:text-4xl">
          Coverflow carousel
        </h1>
        <p className="mb-10 max-w-2xl text-base leading-relaxed text-muted">
          A 3D coverflow ring of cards. Drag it, flick it, or use the arrow keys;
          it loops endlessly and eases into place. Captions, pagination and
          navigation arrows are optional.
        </p>
        <div className="overflow-hidden">
          <CoverflowCarousel
            slides={SLIDES}
            showCaption
            showPagination
            showNavigation
            label="My Grafix Media work coverflow"
          />
        </div>
      </div>
    </main>
  );
}
