import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://mygrafixmedia.com";

  return [
    ...PROJECTS.map((project) => ({
      url: `${baseUrl}/work/${project.id}`,
      lastModified: "2026-11-30",
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: baseUrl,
      lastModified: "2026-09-11",
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/work`,
      lastModified: "2026-09-11",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: "2026-09-11",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/business-automation`,
      lastModified: "2026-12-02",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pwa`,
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/e-commerce`,
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/dashboards`,
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/brand-identity`,
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: "2026-09-11",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: "2026-09-11",
      changeFrequency: "yearly",
      priority: 0.9,
    },
  ];
}
