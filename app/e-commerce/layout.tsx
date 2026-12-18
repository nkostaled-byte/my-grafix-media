import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "E-commerce",
  description:
    "Online stores built for browsing, checkout and repeat orders: product catalogue, cart, secure payment, order notifications and content you can manage. See Nonise Florist and Crumbly.",
  alternates: { canonical: "/e-commerce" },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "https://mygrafixmedia.com/e-commerce",
    title: "E-commerce — My Grafix Media",
    description:
      "A storefront built around how customers buy: clear products, a simple checkout and orders that reach you.",
    siteName: "My Grafix Media",
  },
};

export default function EcommerceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
