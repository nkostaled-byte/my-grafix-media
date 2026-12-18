import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Progressive Web Apps",
  description:
    "My Grafix Media builds progressive web apps that install from the browser, open full screen and live on the home screen — one codebase for desktop and mobile. See the Mgiftana PWA in action.",
  alternates: { canonical: "/pwa" },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "https://mygrafixmedia.com/pwa",
    title: "Progressive Web Apps — My Grafix Media",
    description:
      "A website that installs like an app: full screen, home-screen ready, one build for every device. Built for Mgiftana.",
    siteName: "My Grafix Media",
  },
};

export default function PwaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
