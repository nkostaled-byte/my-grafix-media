export interface Project {
  id: string;
  title: string;
  client: string;
  category: string;
  description: string;
  image: string;
  gallery: string[];
  /** Optional portrait screenshots of the installable app build. */
  mobile?: string[];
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
    image: "/images/projects/my-business-os-v2.webp",
    gallery: [
      "/images/projects/my-business-os-pricing-v2.webp",
      "/images/projects/my-business-os-features-v2.webp",
      "/images/projects/my-business-os-hosting-v2.webp",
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
    id: "crumbly",
    title: "Crumbly",
    client: "Crumbly — Small-batch cookies",
    category: "Digital · E-commerce",
    description:
      "A playful small-batch cookie bakery site with a flavour slideshow, basket drawer and wholesale enquiries.",
    image: "/images/projects/crumbly.webp",
    gallery: [
      "/images/projects/crumbly-flavours.webp",
      "/images/projects/crumbly-story.webp",
      "/images/projects/crumbly-box.webp",
    ],
    year: "2026",
    url: "https://crumbly.mygrafixmedia.com/",
    summary:
      "A cookie brand with real personality: four flavours, a manual slideshow and a basket that turns browsing into an order.",
    challenge:
      "Crumbly needed a bakery site that felt as playful as the cookies while keeping ordering simple: pick flavours, build a box and send the order without a heavy checkout.",
    approach:
      "We built a single-page site around a manual flavour slideshow, bold colour-coded flavour cards and a basket drawer that remembers selections across visits before handing the order over by email.",
    deliverables: [
      "Single-page website",
      "Flavour slideshow",
      "Basket drawer with saved orders",
      "Wholesale enquiry flow",
      "Responsive mobile experience",
    ],
  },
  {
    id: "mgiftana",
    title: "Mgiftana Carwash & Lounge",
    client: "Mgiftana, Clayville",
    category: "Digital · PWA",
    description:
      "A cinematic restaurant, lounge and detailing destination — a full website on desktop that installs as an app on mobile.",
    image: "/images/projects/mgiftana-dining.webp",
    gallery: [
      "/images/projects/mgiftana.webp",
      "/images/projects/mgiftana-detailing.webp",
      "/images/projects/mgiftana-events.webp",
    ],
    mobile: [
      "/images/projects/mgiftana-app-home.webp",
      "/images/projects/mgiftana-app-menu.webp",
      "/images/projects/mgiftana-app-wash.webp",
      "/images/projects/mgiftana-app-book.webp",
    ],
    year: "2026",
    url: "https://mgiftana.mygrafixmedia.com/",
    featured: true,
    summary:
      "One installable site that carries three businesses — fine dining, detailing and nightlife — without splitting the brand.",
    challenge:
      "Mgiftana runs a restaurant, a luxury car wash and an events programme from one address. They needed a single presence that could sell all three, feel like a night out, and live on a phone the way their customers actually use it.",
    approach:
      "We built the identity and the build together: a dark, cinematic single page with full-screen video, section-based navigation, menus, detailing packages and event listings — delivered as a progressive web app so it installs to the home screen and opens full screen on mobile.",
    deliverables: [
      "Visual direction",
      "Cinematic single-page site",
      "Menu and detailing packages",
      "Event listings and enquiries",
      "Installable PWA for mobile",
    ],
  },
  {
    id: "isiphile",
    title: "Isiphile Construction",
    client: "Isiphile Construction (Pty) Ltd",
    category: "Design · Website",
    description:
      "A bold, conversion-focused website for a residential construction and renovation company in Mount Ayliff, with service categories, project photography and a quote request form.",
    image: "/images/projects/isiphile.webp",
    gallery: [
      "/images/projects/isiphile-services.webp",
      "/images/projects/isiphile-why.webp",
      "/images/projects/isiphile-process.webp",
    ],
    year: "2026",
    url: "https://isiphileconstruction.com/",
    featured: true,
    summary:
      "A confident construction website that turns local homeowners into quote requests.",
    challenge:
      "Isiphile Construction needed a clear, credible digital home for its residential building, roofing, flooring and wall-finish services, and a simple way for homeowners to request quotes and send project photos.",
    approach:
      "We built a dark-and-gold branded single-page site around project photography, filterable service cards, a clear four-step process and a quote form that works on mobile.",
    deliverables: [
      "Website design",
      "Service categories and filters",
      "Project gallery",
      "Quote request form with photo upload",
      "Mobile-first responsive build",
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
    category: "Design · Branding",
    description:
      "A premium wine brand world with cinematic bottle mockups for Shiraz, Moscato, Merlot, Cabernet Sauvignon and Sweet Rosé, a four-wine lineup and branded print and event pieces.",
    image: "/images/projects/blackdoll-lineup-flow.webp",
    gallery: [
      "/images/projects/blackdoll-shiraz-flow.webp",
      "/images/projects/blackdoll-moscato-flow.webp",
      "/images/projects/blackdoll-merlot-flow.webp",
      "/images/projects/blackdoll-cabernet-flow.webp",
      "/images/projects/blackdoll-sweet-rose-flow.webp",
    ],
    year: "2026",
    featured: true,
    summary:
      "A cinematic wine brand world built around the real labels, from individual bottle photography to a premium four-wine showcase.",
    challenge:
      "Blackdoll Winery needed a brand world as considered as its wine, with bottle imagery and mockups that stayed true to the real printed labels across every wine in the range.",
    approach:
      "We photographed the real Shiraz, Moscato, Merlot, Cabernet Sauvignon and Sweet Rosé labels in rich cellar, library, vineyard and terrace settings, then carried the identity through a four-bottle lineup, business cards, a pull-up banner and an event gazebo.",
    deliverables: [
      "Visual identity",
      "Wine label application",
      "Five bottle mockups",
      "Four-wine range lineup",
      "Business cards, pull-up banner and gazebo branding",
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
    id: "hulpak",
    title: "Hulpak",
    client: "Hulpak (Pty) Ltd",
    category: "Digital · Website",
    description:
      "A product-led website for an aluminium food packaging manufacturer, with a filterable container catalogue, product details, recipes and sustainability story.",
    image: "/images/projects/hulpak.webp",
    gallery: [
      "/images/projects/hulpak-products.webp",
      "/images/projects/hulpak-sustainability.webp",
      "/images/projects/hulpak-recipes.webp",
    ],
    year: "2026",
    url: "https://hulpak.co.za/",
    featured: true,
    summary:
      "A clean, green product website that makes a large aluminium container catalogue easy to browse.",
    challenge:
      "Hulpak needed one website to present hundreds of aluminium food containers and their specifications while telling a clear sustainability story and helping food businesses find the right container.",
    approach:
      "We built a product-led site with category filters, detailed product pages, a recipes section and a sustainability narrative that keeps Hulpak's green identity consistent throughout.",
    deliverables: [
      "Website design",
      "Product catalogue and filters",
      "Product detail pages",
      "Recipes and sustainability content",
      "Responsive experience",
    ],
  },
  {
    id: "nons-beauty",
    title: "Nons Beauty",
    client: "Nons Beauty, Amersfoort",
    category: "Design · Digital",
    description:
      "A warm, editorial website for a makeup artist in Amersfoort, with a lookbook of finished work, clear service pricing and a WhatsApp booking request form.",
    image: "/images/projects/nons-beauty.webp",
    gallery: [
      "/images/projects/nons-beauty-looks.webp",
      "/images/projects/nons-beauty-services.webp",
      "/images/projects/nons-beauty-booking.webp",
    ],
    year: "2026",
    url: "https://nonsbeauty.mygrafixmedia.com/",
    featured: true,
    summary:
      "A rich, dark beauty brand with clear pricing and a booking flow that opens directly in WhatsApp.",
    challenge:
      "Nons Beauty needed a website that felt as considered as her makeup work while making services, callout fees and booking simple for clients in Amersfoort and nearby towns.",
    approach:
      "We built an editorial dark-and-cream design around close-up photography, a draggable lookbook, transparent service and callout pricing, and a booking form that builds a ready-to-send WhatsApp message.",
    deliverables: [
      "Visual direction",
      "Responsive website",
      "Lookbook gallery",
      "Service and callout pricing",
      "WhatsApp booking form",
    ],
  },
];

export const getProject = (id: string) => PROJECTS.find((project) => project.id === id);
