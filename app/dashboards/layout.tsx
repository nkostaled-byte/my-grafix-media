import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboards & Web Apps",
  description:
    "Custom dashboards and internal web apps that put bookings, orders, stock, invoices and customers in one place. See My Business OS, built by My Grafix Media.",
  alternates: { canonical: "/dashboards" },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "https://mygrafixmedia.com/dashboards",
    title: "Dashboards & Web Apps — My Grafix Media",
    description:
      "One workspace for the daily operating work of a business: bookings, sales, stock, invoices and customers.",
    siteName: "My Grafix Media",
  },
};

export default function DashboardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
