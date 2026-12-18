import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Brand Identity & Digital Platform",
  description:
    "My Grafix Media builds brand identity and the digital platform together: logo, typography, colour and art direction carried straight into the website your customers use.",
  alternates: { canonical: "/brand-identity" },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "https://mygrafixmedia.com/brand-identity",
    title: "Brand Identity & Digital Platform — My Grafix Media",
    description:
      "One system, not two deliverables: the identity and the site built from the same direction.",
    siteName: "My Grafix Media",
  },
};

export default function BrandIdentityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
