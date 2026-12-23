export type MotionWorkAspect = "16/9" | "9/16" | "1/1" | "5/4" | "4/5";

export type MotionWork = {
  slug: string;
  title: string;
  client: string;
  category: string;
  aspect: MotionWorkAspect;
  year: string;
  duration: string;
  description: string;
  poster: string;
  preview: string;
  full: string;
};

/**
 * Motion graphics films. Full videos and short preview loops live in the
 * my-grafix-uploads R2 bucket behind media.mygrafixmedia.com; posters stay in
 * public/images/motion.
 */
const MEDIA = "https://media.mygrafixmedia.com/motion-graphics";

const makeWork = (
  work: Omit<MotionWork, "poster" | "preview" | "full">,
): MotionWork => ({
  ...work,
  poster: `/images/motion/${work.slug}.webp`,
  preview: `${MEDIA}/previews/${work.slug}.mp4`,
  full: `${MEDIA}/full/${work.slug}.mp4`,
});

export const MOTION_WORKS: MotionWork[] = [
  makeWork({
    slug: "mygrafix-services",
    title: "My Grafix Media · Services Film",
    client: "My Grafix Media",
    category: "Studio Film",
    aspect: "16/9",
    year: "2026",
    duration: "0:36",
    description:
      "A 36-second run through Design, Digital and Intelligence, built around real project work and a single orange thread.",
  }),
  makeWork({
    slug: "mygrafix-showreel",
    title: "My Grafix Media · Showreel",
    client: "My Grafix Media",
    category: "Studio Reel",
    aspect: "16/9",
    year: "2026",
    duration: "0:20",
    description:
      "The 20-second showreel: capabilities, selected work and the studio's full positioning in one fast loop.",
  }),
  makeWork({
    slug: "mygrafix-portfolio",
    title: "Portfolio 2026",
    client: "My Grafix Media",
    category: "Portfolio Film",
    aspect: "16/9",
    year: "2026",
    duration: "0:41",
    description:
      "A portfolio film that moves through real websites, brand systems and the studio's 2026 work.",
  }),
  makeWork({
    slug: "mygrafix-reel",
    title: "My Grafix Media · 30s Reel",
    client: "My Grafix Media",
    category: "Social Ad",
    aspect: "9/16",
    year: "2026",
    duration: "0:30",
    description:
      "The vertical 30-second reel: one studio for design, digital and AI, cut for Reels, Shorts and TikTok.",
  }),
  makeWork({
    slug: "mygrafix-launch",
    title: "My Grafix Media · Launch Film",
    client: "My Grafix Media",
    category: "Brand Film",
    aspect: "16/9",
    year: "2026",
    duration: "0:15",
    description:
      "A 15-second launch film that sets up the studio's brand promise and product story.",
  }),
  makeWork({
    slug: "mygrafix-kinetic",
    title: "My Grafix Media · Kinetic Type",
    client: "My Grafix Media",
    category: "Kinetic Type",
    aspect: "1/1",
    year: "2026",
    duration: "0:15",
    description:
      "A square social cut built on kinetic typography and hard-working benefit lines.",
  }),
  makeWork({
    slug: "mygrafix-flyover",
    title: "My Grafix Media · Flyover",
    client: "My Grafix Media",
    category: "Motion Design",
    aspect: "5/4",
    year: "2026",
    duration: "0:14",
    description:
      "A layered flyover through brand, web and campaign work, cut for wide social feeds.",
  }),
  makeWork({
    slug: "form-in-motion",
    title: "FORM in Motion",
    client: "My Grafix Media",
    category: "Motion Study",
    aspect: "16/9",
    year: "2026",
    duration: "0:15",
    description:
      "A typographic motion study exploring form, rhythm and the studio's design language.",
  }),
  makeWork({
    slug: "my-business-os-ad",
    title: "My Business OS · Ad",
    client: "My Business OS",
    category: "Product Ad",
    aspect: "16/9",
    year: "2026",
    duration: "0:31",
    description:
      "A 31-second product ad showing bookings, POS, stock and invoicing living in one dashboard.",
  }),
  makeWork({
    slug: "my-business-os-reel",
    title: "My Business OS · Reel",
    client: "My Business OS",
    category: "Product Reel",
    aspect: "9/16",
    year: "2026",
    duration: "0:36",
    description:
      "The vertical product reel: from five disconnected apps to one business operating system.",
  }),
  makeWork({
    slug: "my-business-os-kinetic",
    title: "My Business OS · Kinetic",
    client: "My Business OS",
    category: "Kinetic Type",
    aspect: "1/1",
    year: "2026",
    duration: "0:15",
    description:
      "A compact kinetic cut built for paid social and product updates.",
  }),
  makeWork({
    slug: "crumbly-motion",
    title: "Crumbly · Motion Ad",
    client: "Crumbly",
    category: "Brand Ad",
    aspect: "16/9",
    year: "2026",
    duration: "0:20",
    description:
      "A flavour-forward 20-second motion ad where the bitten cookie becomes the stage.",
  }),
  makeWork({
    slug: "crumbly-tour",
    title: "Crumbly · Website Tour",
    client: "Crumbly",
    category: "Website Film",
    aspect: "16/9",
    year: "2026",
    duration: "0:37",
    description:
      "A guided motion tour through the Crumbly storefront, flavour cards and basket flow.",
  }),
  makeWork({
    slug: "crumbly-build-log",
    title: "Crumbly · Build Log",
    client: "Crumbly",
    category: "Process Film",
    aspect: "16/9",
    year: "2026",
    duration: "0:43",
    description:
      "A build-log film showing how the Crumbly site was designed, built and tested.",
  }),
  makeWork({
    slug: "kueen-promo",
    title: "KUEEN · Artist Promo",
    client: "KUEEN",
    category: "Artist Promo",
    aspect: "9/16",
    year: "2026",
    duration: "0:28",
    description:
      "A vertical promo for KUEEN, The Amapiano Queen, carrying the dark editorial identity through every frame.",
  }),
  makeWork({
    slug: "mgiftana-pwa",
    title: "Mgiftana · PWA Launch Ad",
    client: "Mgiftana Carwash & Lounge",
    category: "Launch Ad",
    aspect: "9/16",
    year: "2026",
    duration: "0:58",
    description:
      "A 58-second launch ad for the Mgiftana app: dining, detailing and events in one place.",
  }),
  makeWork({
    slug: "mgiftana-tour",
    title: "Mgiftana · App Tour",
    client: "Mgiftana Carwash & Lounge",
    category: "Product Tour",
    aspect: "16/9",
    year: "2026",
    duration: "0:38",
    description:
      "A product tour of the Mgiftana PWA, from table bookings and menus to the wash queue.",
  }),
  makeWork({
    slug: "nons-beauty-ad",
    title: "Nons Beauty · Ad",
    client: "Nons Beauty",
    category: "Brand Ad",
    aspect: "9/16",
    year: "2026",
    duration: "0:35",
    description:
      "A warm, editorial vertical ad for Nons Beauty, moving from finished looks to clear pricing and WhatsApp booking.",
  }),
  makeWork({
    slug: "all-white-nton-nton",
    title: "Mgiftana · All White Nton Nton",
    client: "Mgiftana Carwash & Lounge",
    category: "Event Ad",
    aspect: "4/5",
    year: "2026",
    duration: "0:36",
    description:
      "An artist-led event animation for Mgiftana's All White Nton Nton, built for social feeds.",
  }),
];
