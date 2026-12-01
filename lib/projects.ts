export interface Project {
  id: string;
  title: string;
  client: string;
  category: string;
  description: string;
  image: string;
  gallery: string[];
  year: string;
  url?: string;
  featured?: boolean;
  summary: string;
  challenge: string;
  approach: string;
  deliverables: string[];
}

/**
 * Real projects shipped by My Grafix Media.
 * `url` is only set when the project is live and publicly reachable.
 */
export const PROJECTS: Project[] = [
  {
    id: "my-business-os",
    title: "My Business OS",
    client: "My Grafix Media",
    category: "Digital · Platform",
    description:
      "A full business operating system for bookings, POS, orders, inventory, invoicing, customers and reporting.",
    image: "/images/projects/my-business-os.webp",
    gallery: [
      "/images/projects/my-business-os-pricing.webp",
      "/images/projects/my-business-os-features.webp",
      "/images/projects/my-business-os-hosting.webp",
    ],
    year: "2026",
    url: "https://dashboard.mygrafixmedia.com/",
    featured: true,
    summary:
      "One workspace for the daily operating work of a service or product business.",
    challenge:
      "Growing businesses run bookings, sales, stock, invoices and customer records across separate tools. That creates duplicate work and makes the day-to-day hard to see.",
    approach:
      "We built one dashboard around the work a business actually does, with shared data, role-based access and a clear overview of revenue, orders, bookings and customers.",
    deliverables: [
      "Business dashboard",
      "Bookings and POS",
      "Orders and inventory",
      "Invoicing and customer CRM",
      "Subscription billing",
    ],
  },
  {
    id: "nonise-florist",
    title: "Nonise Florist",
    client: "Nonise Florist, Pietermaritzburg",
    category: "Digital · E-commerce",
    description:
      "A florist storefront with product catalogue, gallery, online ordering and PayFast checkout.",
    image: "/images/projects/nonise-florist.webp",
    gallery: [
      "/images/projects/nonise-florist-shop.webp",
      "/images/projects/nonise-florist-gallery.webp",
      "/images/projects/nonise-florist-about.webp",
    ],
    year: "2026",
    url: "https://noniseflorist.com/",
    featured: true,
    summary:
      "A warm, editorial storefront that lets customers browse arrangements and order online.",
    challenge:
      "The florist needed a website that felt as personal as the shop while making it easy to browse products, see real work and complete an order.",
    approach:
      "We built a product-led storefront around photography, clear categories and a simple checkout, with content the team can manage.",
    deliverables: [
      "Storefront design",
      "Product catalogue",
      "Online checkout",
      "Gallery and content",
      "Mobile experience",
    ],
  },
  {
    id: "luxury-barbershop",
    title: "Luxury Barbershop",
    client: "Legacy Barber",
    category: "Digital · Bookings",
    description:
      "A premium barbershop experience with online booking, services, shop and an admin dashboard.",
    image: "/images/projects/luxury-barbershop.webp",
    gallery: [
      "/images/projects/luxury-barbershop-services.webp",
      "/images/projects/luxury-barbershop-team.webp",
      "/images/projects/luxury-barbershop-booking.webp",
    ],
    year: "2026",
    url: "https://luxury-barbershop.mygrafix.workers.dev/",
    featured: true,
    summary:
      "A cinematic barbershop site that turns brand atmosphere into bookings.",
    challenge:
      "The barbershop needed a premium digital presence that could handle appointments, services, products and customer records without losing the feel of the shop.",
    approach:
      "We paired a bold, image-led front end with a practical booking flow and an operations dashboard for the team.",
    deliverables: [
      "Brand-led website",
      "Online booking",
      "Services and shop",
      "Admin dashboard",
      "Customer records",
    ],
  },
  {
    id: "blackdoll-winery",
    title: "Blackdoll Winery",
    client: "Blackdoll Winery",
    category: "Design · Digital",
    description:
      "A cinematic brand site for a South African winery, with wine showcase, story and enquiry flow.",
    image: "/images/projects/blackdoll-winery.webp",
    gallery: [
      "/images/projects/blackdoll-winery-story.webp",
      "/images/projects/blackdoll-winery-wines.webp",
      "/images/projects/blackdoll-winery-house.webp",
    ],
    year: "2026",
    featured: true,
    summary:
      "A dark, editorial website that gives a premium wine label room to feel collectible.",
    challenge:
      "The winery needed a digital home that felt as considered as its bottles and could present the range without flattening the brand.",
    approach:
      "We built the site around large product imagery, restrained typography and a simple path from discovery to enquiry.",
    deliverables: [
      "Visual direction",
      "Responsive website",
      "Product showcase",
      "Brand story",
      "Enquiry flow",
    ],
  },
  {
    id: "one-umbrella-events",
    title: "One Umbrella Events Solutions",
    client: "One Umbrella Events Solutions",
    category: "Digital · Enquiries",
    description:
      "An event infrastructure website with service showcase, gallery, theme switching and quote enquiries.",
    image: "/images/projects/one-umbrella-events.webp",
    gallery: [
      "/images/projects/one-umbrella-events-services.webp",
      "/images/projects/one-umbrella-events-gallery.webp",
      "/images/projects/one-umbrella-events-about.webp",
    ],
    year: "2026",
    summary:
      "A polished event-services site that makes complex setups feel easy to book.",
    challenge:
      "The business offers a wide range of event infrastructure, and the website needed to make that range feel clear rather than overwhelming.",
    approach:
      "We organised the offer into focused services, paired them with strong event photography and built a quote flow that captures the right details.",
    deliverables: [
      "Website design",
      "Service structure",
      "Gallery",
      "Quote enquiry flow",
      "Theme support",
    ],
  },
  {
    id: "kueen",
    title: "KUEEN",
    client: "KUEEN — The Amapiano Queen",
    category: "Design · Digital",
    description:
      "An editorial portfolio and booking site for an Amapiano DJ, built around a bold visual identity.",
    image: "/images/projects/kueen.webp",
    gallery: [
      "/images/projects/kueen-bio.webp",
      "/images/projects/kueen-gallery.webp",
      "/images/projects/kueen-bookings.webp",
    ],
    year: "2026",
    summary:
      "A high-energy artist site that makes the brand feel as loud as the set.",
    challenge:
      "The artist needed a portfolio that could carry a strong personality across bio, gallery, mixes and bookings without feeling like a template.",
    approach:
      "We built the identity and site together: oversized type, a deep red palette, editorial photography and a direct booking path.",
    deliverables: [
      "Visual identity",
      "Artist portfolio",
      "Gallery and mixes",
      "Booking enquiries",
      "Responsive experience",
    ],
  },
];

export const getProject = (id: string) => PROJECTS.find((project) => project.id === id);
