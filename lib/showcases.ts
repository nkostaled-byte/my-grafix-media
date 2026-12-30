import { PROJECTS, type Project } from "@/lib/projects";

export type ShowcaseKey =
  | "dashboards"
  | "brand-identity"
  | "e-commerce"
  | "pwa"
  | "business-automation";

export interface Showcase {
  key: ShowcaseKey;
  kicker: string;
  title: string;
  description: string;
  projectIds: string[];
  concept?: {
    title: string;
    body: string;
    ctaHref: string;
    ctaLabel: string;
  };
}

export const SHOWCASES: Record<ShowcaseKey, Showcase> = {
  dashboards: {
    key: "dashboards",
    kicker: "Dashboards & Web Apps",
    title: "Dashboards",
    description:
      "Custom dashboards and web apps that put bookings, sales, stock, invoices and customers in one place. Open the case study or visit the live product.",
    projectIds: ["my-business-os"],
  },
  "brand-identity": {
    key: "brand-identity",
    kicker: "Brand Identity & Digital Platforms",
    title: "Branding & Digital",
    description:
      "Brand identities carried straight through into the websites and platforms customers use. Browse the projects, open a case study, or visit each one live.",
    projectIds: [
      "hulpak",
      "isiphile",
      "blackdoll-winery",
      "kueen",
      "nons-beauty",
      "mgiftana",
      "one-umbrella-events",
      "luxury-barbershop",
    ],
  },
  "e-commerce": {
    key: "e-commerce",
    kicker: "E-commerce",
    title: "E-commerce",
    description:
      "Online stores built around browsing, checkout and repeat orders. Browse the stores, read the case study, or visit the live shop.",
    projectIds: ["nonise-florist", "crumbly"],
  },
  pwa: {
    key: "pwa",
    kicker: "Progressive Web Apps",
    title: "PWAs",
    description:
      "Websites that install from the browser, open full screen and work on any device. Read the case study or open the app live.",
    projectIds: ["mgiftana"],
  },
  "business-automation": {
    key: "business-automation",
    kicker: "AI Automation",
    title: "AI Automation",
    description:
      "Connected workflows that answer enquiries, move orders and keep your tools in sync without the retyping. Here is the direction, and you can ask us to map one for your business.",
    projectIds: [],
    concept: {
      title: "AI Workflow Automation",
      body: "A connected automation flow — enquiry, CRM, email and team notification working as one system.",
      ctaHref: "/contact",
      ctaLabel: "Discuss an Automation",
    },
  },
};

export function getShowcase(key: ShowcaseKey) {
  const showcase = SHOWCASES[key];
  const projects = showcase.projectIds
    .map((id) => PROJECTS.find((project) => project.id === id))
    .filter((project): project is Project => Boolean(project));
  return { showcase, projects };
}
