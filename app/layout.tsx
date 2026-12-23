import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { MayaAssistant } from "@/components/maya/MayaAssistant";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { MotionProvider } from "@/components/motion/MotionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mygrafixmedia.com"),
  title: {
    default: "My Grafix Media — Design · Digital · Intelligence",
    template: "%s — My Grafix Media",
  },
  description:
    "My Grafix Media combines design, motion graphics, digital experiences and intelligent systems to help ambitious businesses stand out, work smarter and move forward.",
  keywords: [
    "design agency",
    "motion graphics",
    "video ads",
    "product launch videos",
    "brand films",
    "web development",
    "mobile app development",
    "progressive web apps",
    "offline apps",
    "branding",
    "AI automation",
    "digital agency",
    "web design",
    "e-commerce",
    "AI agents",
    "business systems",
  ],
  authors: [{ name: "My Grafix Media" }],
  creator: "My Grafix Media",
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "https://mygrafixmedia.com",
    title: "My Grafix Media — Design · Digital · Intelligence",
    description:
      "My Grafix Media combines design, motion graphics, digital experiences and intelligent systems to help ambitious businesses stand out, work smarter and move forward.",
    siteName: "My Grafix Media",
    images: [
      {
        url: "/og/my-grafix-media-og.jpg",
        width: 1200,
        height: 630,
        alt: "My Grafix Media — Design · Digital · Intelligence",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og/my-grafix-media-og.jpg"],
    title: "My Grafix Media — Design · Digital · Intelligence",
    description:
      "My Grafix Media combines design, motion graphics, digital experiences and intelligent systems to help ambitious businesses stand out, work smarter and move forward.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: { canonical: "/" },
  appleWebApp: {
    capable: true,
    title: "My Grafix",
    statusBarStyle: "default",
  },
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("mygrafix-theme")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";var c=d?"#080808":"#f5f0e8";var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute("content",c);}catch(e){}})();`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f0e8" },
    { media: "(prefers-color-scheme: dark)", color: "#080808" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${playfairDisplay.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.png" type="image/png" sizes="64x64" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        {/* Resolve the saved theme before first paint so the page never
            flashes the wrong palette. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Google Tag (GTM-K8CGCP9H) — once per page, from the root layout. */}
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-K8CGCP9H"
          strategy="afterInteractive"
        />
        <Script id="google-tag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
      </head>
      <body className="min-h-svh flex flex-col">
        <MotionProvider>
          <Header />
          {children}
          <MayaAssistant />
          <CookieConsent />
        </MotionProvider>
      </body>
    </html>
  );
}
