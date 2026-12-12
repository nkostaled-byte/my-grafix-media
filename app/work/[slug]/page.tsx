import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Footer } from "@/components/layout/Footer";
import { ThemeProjectImage } from "@/components/ui/ThemeProjectImage";
import { PROJECTS, getProject } from "@/lib/projects";
import { generateCaseStudySchema } from "@/lib/structured-data";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Case Study" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${slug}` },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const caseStudySchema = generateCaseStudySchema(project);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(caseStudySchema) }}
      />
      <main className="pt-20">
        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1600px]">
            <Link
              href="/work"
              className="mb-12 inline-flex text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              ← Back to selected work
            </Link>
            <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-20">
              <div className="lg:col-span-8">
                <p className="mb-6 text-sm font-medium uppercase tracking-wider text-subtle">
                  {project.category}
                </p>
                <h1 className="max-w-5xl text-5xl font-medium leading-tight tracking-tight md:text-7xl">
                  {project.title}
                </h1>
              </div>
              <div className="lg:col-span-4 lg:pb-2">
                <p className="mb-2 text-sm text-subtle">Client</p>
                <p className="text-lg text-muted">{project.client}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {project.url && (
                    <Button
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Visit Website
                    </Button>
                  )}
                  <Button href="/contact" variant="secondary">
                    Start a Project
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container-padding">
          <div className="mx-auto max-w-[1600px] overflow-hidden rounded-3xl border border-border bg-background">
            <div className="relative aspect-[16/8]">
              <ThemeProjectImage
                src={project.image}
                alt={`${project.title} website`}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </div>
          <p className="mx-auto mt-4 max-w-[1600px] text-xs uppercase tracking-wider text-subtle">
            {project.url
              ? "Live project — visit the website to explore the full experience."
              : "Selected project visual."}
          </p>
        </section>

        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1600px]">
            <div className="mb-8 flex items-end justify-between gap-6 border-b border-border pb-6">
              <p className="kicker text-muted">Project gallery</p>
              <span className="mono-label text-subtle">
                {project.gallery.length} views
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {project.gallery.map((src, index) => (
                <div
                  key={src}
                  className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-border bg-background"
                >
                  <ThemeProjectImage
                    src={src}
                    alt={`${project.title} detail ${index + 1}`}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {project.mobile && project.mobile.length > 0 && (
          <section className="section-spacing container-padding">
            <div className="mx-auto max-w-[1600px]">
              <div className="mb-8 flex items-end justify-between gap-6 border-b border-border pb-6">
                <p className="kicker text-muted">On mobile</p>
                <span className="mono-label text-subtle">Installable app</span>
              </div>
              <div className="mx-auto grid max-w-[1160px] grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
                {project.mobile.map((src, index) => (
                  <div
                    key={src}
                    className="relative aspect-[390/844] overflow-hidden rounded-[24px] border border-border bg-background"
                  >
                    <ThemeProjectImage
                      src={src}
                      alt={`${project.title} app screen ${index + 1}`}
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="section-spacing container-padding">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
            <div className="lg:col-span-5">
              <p className="mb-5 text-sm font-medium uppercase tracking-wider text-subtle">
                Overview
              </p>
              <h2 className="text-3xl font-medium leading-tight tracking-tight md:text-4xl">
                {project.summary}
              </h2>
            </div>
            <div className="space-y-12 text-lg leading-relaxed text-muted lg:col-span-7">
              <div>
                <h3 className="mb-3 text-xl font-medium text-foreground">
                  The challenge
                </h3>
                <p>{project.challenge}</p>
              </div>
              <div>
                <h3 className="mb-3 text-xl font-medium text-foreground">
                  The approach
                </h3>
                <p>{project.approach}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section-spacing container-padding bg-border/20">
          <div className="mx-auto max-w-[1200px]">
            <p className="mb-8 text-sm font-medium uppercase tracking-wider text-subtle">
              What this project includes
            </p>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {project.deliverables.map((item, index) => (
                <div key={item} className="border-t border-border py-5 text-xl font-medium">
                  <span className="mr-4 text-sm text-subtle">0{index + 1}</span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1200px] rounded-3xl border border-border p-10 text-center md:p-16">
            <h2 className="mb-6 text-4xl font-medium tracking-tight md:text-5xl">
              Have a project with a similar challenge?
            </h2>
            <p className="mx-auto mb-9 max-w-2xl text-lg leading-relaxed text-muted">
              Tell us what you are building and we can explore the right
              combination of design, digital, and intelligence.
            </p>
            <Button href="/contact" size="large">
              Start a Project
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
