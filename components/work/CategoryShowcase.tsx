import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Kicker } from "@/components/ui/Kicker";
import { ThemeProjectImage } from "@/components/ui/ThemeProjectImage";
import { AutomationSystemArtwork } from "@/components/motion/AutomationSystemArtwork";
import { Reveal } from "@/components/motion/Reveal";
import type { Project } from "@/lib/projects";
import { getShowcase, type ShowcaseKey } from "@/lib/showcases";

/**
 * Category landing page: the projects that belong to a service area, shown as
 * scannable cards with case-study and live-site links so visitors can go
 * straight to the details or the website.
 */
export function CategoryShowcase({ category }: { category: ShowcaseKey }) {
  const { showcase, projects } = getShowcase(category);

  return (
    <main className="pt-20">
      <section className="container-padding pb-12 pt-14 md:pb-16 md:pt-20">
        <div className="mx-auto max-w-[1600px]">
          <Reveal className="max-w-4xl">
            <Kicker className="mb-5">{showcase.kicker}</Kicker>
            <h1 className="display-lg mb-6 text-3xl md:text-5xl lg:text-6xl">
              {showcase.title}
            </h1>
            <p className="max-w-3xl text-lg leading-relaxed text-muted md:text-xl">
              {showcase.description}
            </p>
            <Link
              href="/work"
              className="mono-label mt-7 inline-flex items-center gap-2 text-subtle transition-colors hover:text-accent-brand"
            >
              <span aria-hidden="true">←</span> Back to all work
            </Link>
          </Reveal>
        </div>
      </section>

      {projects.length > 0 ? (
        <section className="section-spacing border-t border-border bg-surface container-padding">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="mb-12 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <Kicker className="mb-3">Projects</Kicker>
                <h2 className="display-lg text-2xl md:text-3xl">
                  {projects.length === 1
                    ? `The ${showcase.title} project`
                    : `${showcase.title} projects`}
                </h2>
              </div>
              <span className="mono-label text-subtle">
                {projects.length} {projects.length === 1 ? "project" : "projects"}
              </span>
            </Reveal>

            <div
              className={`grid grid-cols-1 gap-8 md:grid-cols-2 ${
                projects.length === 1 ? "max-w-3xl" : ""
              }`}
            >
              {projects.map((project) => (
                <ProjectListCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="container-padding pb-24 pt-4 md:pb-32">
          <div className="mx-auto max-w-[1600px]">
            {showcase.concept && (
              <Reveal className="overflow-hidden rounded-[12px] border border-border bg-surface">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="relative aspect-[16/10] overflow-hidden bg-surface-raised lg:col-span-7 lg:aspect-auto lg:min-h-[420px]">
                    <AutomationSystemArtwork className="h-full w-full" />
                  </div>
                  <div className="flex flex-col justify-center gap-5 p-8 md:p-12 lg:col-span-5">
                    <span className="mono-label w-fit rounded-full border border-border px-3 py-1 text-subtle">
                      Concept direction
                    </span>
                    <h2 className="display-lg text-2xl md:text-3xl">
                      {showcase.concept.title}
                    </h2>
                    <p className="text-base leading-relaxed text-muted">
                      {showcase.concept.body}
                    </p>
                    <p className="text-sm leading-relaxed text-subtle">
                      Live automation projects are not published here yet. Bring
                      us the process that eats your team&apos;s week and we&apos;ll
                      map the workflow with you.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button href={showcase.concept.ctaHref} size="large">
                        {showcase.concept.ctaLabel}
                      </Button>
                      <Button
                        href="/services#intelligence"
                        variant="secondary"
                        size="large"
                      >
                        Explore Automation Services
                      </Button>
                    </div>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      <section className="section-spacing container-padding bg-foreground text-background">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <Kicker className="mb-5 text-background/55">Ready to Start?</Kicker>
            <h2 className="display-lg text-3xl md:text-5xl">
              Let&apos;s build something brilliant together.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed opacity-75 md:text-lg">
              Tell us what you are building and we&apos;ll help you find the
              right combination of design, digital and intelligence.
            </p>
          </div>
          <Button href="/contact" variant="inverse" size="large">
            Start a Project
          </Button>
        </div>
      </section>
    </main>
  );
}

function ProjectListCard({ project }: { project: Project }) {
  return (
    <Reveal distance={16}>
      <div className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-border bg-background">
        <Link
          href={`/work/${project.id}`}
          aria-label={`View ${project.title} case study`}
          className="relative block aspect-[16/10] overflow-hidden bg-surface-raised"
        >
          <ThemeProjectImage
            src={project.image}
            alt={`${project.title} website`}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        <div className="flex flex-1 flex-col p-6 md:p-7">
          <p className="mono-label mb-2 text-subtle">
            {project.category} · {project.year}
          </p>
          <h3 className="display-lg text-xl md:text-2xl">
            <Link
              href={`/work/${project.id}`}
              className="transition-colors duration-200 hover:text-accent-brand"
            >
              {project.title}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-subtle">{project.client}</p>
          <p className="mt-4 flex-1 text-sm leading-relaxed text-muted md:text-base">
            {project.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={`/work/${project.id}`} variant="secondary">
              View Case Study
            </Button>
            {project.url && (
              <Button href={project.url} target="_blank" rel="noreferrer">
                Visit Website
              </Button>
            )}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
