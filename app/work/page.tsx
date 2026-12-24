"use client";

import { Footer } from "@/components/layout/Footer";
import { Kicker } from "@/components/ui/Kicker";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { PROJECTS } from "@/lib/projects";
import { BrandingFolders, ProjectFolders } from "@/components/work/BrandingFolders";
import { ClotheslineGallery } from "@/components/work/ClotheslineGallery";
import { MobileShowcase } from "@/components/work/MobileShowcase";
import { ProjectCoverflow } from "@/components/work/ProjectCoverflow";
import { MotionGraphicsShowcase } from "@/components/work/MotionGraphicsShowcase";
import { MOTION_WORKS } from "@/lib/motion-works";

export default function WorkPage() {
  return (
    <>
      <main className="pt-20">
        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="max-w-4xl">
              <Kicker className="mb-5">Our Work</Kicker>
              <h1 className="display-lg mb-7 text-3xl md:text-5xl lg:text-6xl">
                Design, Digital, and Intelligence projects that make businesses
                impossible to ignore.
              </h1>
              <p className="max-w-3xl text-lg leading-relaxed text-muted md:text-xl">
                Real websites, platforms and brand systems built for ambitious
                businesses. Explore the work and visit the live projects where
                they are public.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="mb-10 flex flex-col gap-6 border-b border-border pb-6 md:mb-12 md:flex-row md:items-end md:justify-between">
              <div>
                <Kicker className="mb-4">Selected Work</Kicker>
                <h2 className="display-lg text-3xl md:text-4xl lg:text-5xl">
                  Move through the work
                </h2>
              </div>
              <span className="mono-label text-subtle">
                {PROJECTS.length} websites &amp; apps · drag, scroll or use ← →
              </span>
            </Reveal>
            <ProjectCoverflow
              projects={PROJECTS}
              label="All My Grafix Media websites and apps"
            />
          </div>
        </section>

        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="mb-14 flex flex-col gap-6 border-b border-border pb-6 md:mb-20 md:flex-row md:items-end md:justify-between">
              <div>
                <Kicker className="mb-4">In Your Pocket</Kicker>
                <h2 className="display-lg text-3xl md:text-4xl lg:text-5xl">
                  PWA &amp; Mobile Apps
                </h2>
              </div>
              <span className="mono-label text-subtle">
                Installable from the browser · one build for web and phone
              </span>
            </Reveal>
            <MobileShowcase />
          </div>
        </section>

        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="mb-14 flex flex-col gap-6 border-b border-border pb-6 md:mb-20 md:flex-row md:items-end md:justify-between">
              <div>
                <Kicker className="mb-4">Design Folder</Kicker>
                <h2 className="display-lg text-3xl md:text-4xl lg:text-5xl">
                  Branding
                </h2>
              </div>
              <span className="mono-label text-subtle">
                Click a folder to open · tap a mockup to view
              </span>
            </Reveal>
            <div className="flex flex-wrap items-start justify-center gap-x-14 gap-y-16 pt-16 md:pt-10">
              <BrandingFolders />
            </div>
          </div>
        </section>

        <section id="projects" className="section-spacing container-padding scroll-mt-24">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="mb-14 flex flex-col gap-6 border-b border-border pb-6 md:mb-20 md:flex-row md:items-end md:justify-between">
              <div>
                <Kicker className="mb-4">Brand Projects</Kicker>
                <h2 className="display-lg text-3xl md:text-4xl lg:text-5xl">
                  Projects
                </h2>
              </div>
              <span className="mono-label text-subtle">
                Click a folder to open · tap a mockup to view
              </span>
            </Reveal>
            <div className="flex flex-wrap items-start justify-center gap-x-14 gap-y-16 pt-16 md:pt-10">
              <ProjectFolders />
            </div>
          </div>
        </section>

        <section className="section-spacing container-padding">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="mb-14 flex flex-col gap-6 border-b border-border pb-6 md:mb-20 md:flex-row md:items-end md:justify-between">
              <div>
                <Kicker className="mb-4">On The Line</Kicker>
                <h2 className="display-lg text-3xl md:text-4xl lg:text-5xl">
                  Flyers
                </h2>
              </div>
              <span className="mono-label text-subtle">7 prints on a clothesline</span>
            </Reveal>
            <ClotheslineGallery />
          </div>
        </section>

        <section id="motion" className="section-spacing container-padding scroll-mt-24">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="mb-10 flex flex-col gap-6 border-b border-border pb-6 md:mb-12 md:flex-row md:items-end md:justify-between">
              <div>
                <Kicker className="mb-4">Motion Graphics</Kicker>
                <h2 className="display-lg text-3xl md:text-4xl lg:text-5xl">
                  Stories that move.
                </h2>
              </div>
              <span className="mono-label max-w-md text-subtle md:text-right">
                {MOTION_WORKS.length} films · brand ads, product launches, reels
                &amp; kinetic type · click to play
              </span>
            </Reveal>
            <Reveal className="mb-10 max-w-3xl md:mb-12">
              <p className="text-base leading-relaxed text-muted md:text-lg">
                Motion graphics for ads, product launches, social campaigns and
                brand stories. Every tile previews on a silent loop. Click any
                film to watch the full piece with sound.
              </p>
            </Reveal>
            <MotionGraphicsShowcase />
          </div>
        </section>

        <section className="section-spacing container-padding bg-foreground text-background">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="max-w-2xl">
              <Kicker className="mb-5 text-background/55">Ready to Start?</Kicker>
              <h2 className="display-lg mb-6 text-3xl md:text-5xl">
                Let&apos;s build something brilliant together.
              </h2>
              <p className="mb-8 max-w-xl text-base leading-relaxed opacity-75 md:text-lg">
                Tell us what you are building and we&apos;ll help you find the right
                combination of design, digital and intelligence.
              </p>
              <div className="flex justify-center">
                <Button href="/contact" variant="inverse" size="large">
                  Start a Project
                </Button>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
