import type { Metadata } from "next";
import { generateServiceSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Design, Digital, and Intelligence services from My Grafix Media. Brand identity, motion graphics, video ads, product launch films, web development, e-commerce, AI automation, and intelligent systems for ambitious businesses.",
  alternates: { canonical: "/services" },
};

const serviceSchema = generateServiceSchema();

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      {children}
    </>
  );
}
