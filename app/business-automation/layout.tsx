import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Business Automation",
  description:
    "My Grafix Media designs and builds business automations that remove repetitive work, respond faster and connect the tools you already use. Solutions for leads, orders, support, bookings, finance, operations and marketing.",
  alternates: { canonical: "/business-automation" },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "https://mygrafixmedia.com/business-automation",
    title: "Business Automation — My Grafix Media",
    description:
      "We design and build automations that remove repetitive work, respond faster and keep your existing systems in sync.",
    siteName: "My Grafix Media",
  },
};

export default function BusinessAutomationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
