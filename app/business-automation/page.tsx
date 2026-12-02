"use client";

import {
  BarChart3,
  Calculator,
  CalendarClock,
  CalendarX,
  ChartNoAxesCombined,
  Clock,
  Headset,
  Inbox,
  Megaphone,
  RefreshCw,
  ShoppingBag,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { AutomationWorkflow } from "@/components/motion/AutomationWorkflow";
import { ProblemSelector } from "@/components/automation/ProblemSelector";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Kicker } from "@/components/ui/Kicker";
import { Section } from "@/components/ui/Section";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SignalRail } from "@/components/motion/Signal";

const PROBLEMS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Inbox,
    title: "Enquiries go cold",
    body: "A lead arrives while the team is busy. By the time someone replies, the moment has passed.",
  },
  {
    icon: RefreshCw,
    title: "Orders are retyped",
    body: "The same order is copied between the shop, the spreadsheet and the invoice.",
  },
  {
    icon: Clock,
    title: "Customers wait",
    body: "Routine questions queue behind work that actually needs a person.",
  },
  {
    icon: CalendarX,
    title: "Appointments slip",
    body: "No-shows and double-bookings because reminders and calendars don't talk.",
  },
  {
    icon: Calculator,
    title: "Admin eats the week",
    body: "Invoices, quotes and follow-ups are rebuilt by hand, every time.",
  },
  {
    icon: BarChart3,
    title: "Reports are stale",
    body: "By the time the numbers are compiled, the decision has moved on.",
  },
];

const SOLUTIONS: {
  icon: LucideIcon;
  title: string;
  summary: string;
  items: string[];
}[] = [
  {
    icon: Target,
    title: "Lead generation and sales",
    summary: "Capture, qualify and route enquiries before they go cold.",
    items: [
      "Enquiry capture",
      "Lead qualification",
      "Follow-up sequences",
      "Quote requests",
      "CRM sync",
    ],
  },
  {
    icon: ShoppingBag,
    title: "E-commerce and order management",
    summary: "Move orders from checkout to fulfilment without retyping.",
    items: [
      "Order intake",
      "Payment confirmation",
      "Stock sync",
      "Fulfilment updates",
      "Abandoned checkout recovery",
    ],
  },
  {
    icon: Headset,
    title: "Customer service",
    summary: "Answer routine questions instantly and escalate what matters.",
    items: [
      "AI first response",
      "Ticket routing",
      "Knowledge-base answers",
      "Human escalation",
      "CSAT follow-up",
    ],
  },
  {
    icon: CalendarClock,
    title: "Appointments and bookings",
    summary: "Keep calendars, reminders and customers in sync.",
    items: [
      "Online booking",
      "Calendar sync",
      "Reminders",
      "Rescheduling",
      "No-show follow-up",
    ],
  },
  {
    icon: Wallet,
    title: "Finance and administration",
    summary: "Capture, approve and file paperwork without the retyping.",
    items: [
      "Invoice creation",
      "Payment reminders",
      "Expense capture",
      "Reconciliation",
      "Document filing",
    ],
  },
  {
    icon: ChartNoAxesCombined,
    title: "Operations and reporting",
    summary: "See the business as it runs, not a week later.",
    items: [
      "Daily digests",
      "KPI reporting",
      "Threshold alerts",
      "Inventory reorder",
      "Team handoffs",
    ],
  },
  {
    icon: Megaphone,
    title: "Marketing and content workflows",
    summary: "Move content from brief to published without the chase.",
    items: [
      "Content briefs",
      "Approval flows",
      "Publishing schedules",
      "Campaign reporting",
      "Asset organisation",
    ],
  },
];

const PROCESS = [
  {
    number: "01",
    title: "Discover",
    description:
      "We map the work, the handoffs and the tools that slow you down.",
  },
  {
    number: "02",
    title: "Design",
    description:
      "We design the workflow around your actual process, not a template.",
  },
  {
    number: "03",
    title: "Integrate",
    description:
      "We connect the systems you already use through APIs and shared data.",
  },
  {
    number: "04",
    title: "Test",
    description: "We run real cases before anything reaches a customer.",
  },
  {
    number: "05",
    title: "Deploy",
    description: "We ship, monitor and refine as the business changes.",
  },
];

export default function BusinessAutomationPage() {
  return (
    <main>
      {/* Hero */}
      <section className="overflow-hidden pt-36 pb-20 md:pt-40 md:pb-24">
        <div className="container-padding mx-auto max-w-[1600px]">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <Reveal>
                <Kicker>Business Automation</Kicker>
                <h1 className="display-xl mt-5 text-[2.6rem] sm:text-5xl md:text-6xl lg:text-[4.75rem]">
                  Let the routine run itself.
                </h1>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={0.05}>
                <p className="max-w-xl text-lg leading-relaxed text-muted md:text-xl">
                  We design and build automations that remove repetitive work,
                  respond faster and keep your existing systems in sync — so
                  your team can focus on the work that actually needs a person.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    href="/contact"
                    size="large"
                    className="w-full sm:w-auto"
                  >
                    Discuss an Automation
                  </Button>
                  <Button
                    href="#process"
                    variant="secondary"
                    size="large"
                    className="w-full sm:w-auto"
                  >
                    How it works
                  </Button>
                </div>
                <p className="mono-label mt-6 text-subtle">
                  We connect the tools you already use. No rip-and-replace.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="mx-auto mt-14 max-w-[1180px]">
            <Reveal delay={0.1} distance={24}>
              <AutomationWorkflow />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Business problems */}
      <Section className="bg-surface">
        <div className="mx-auto max-w-[1600px]">
          <Reveal className="max-w-3xl">
            <Kicker>Where the day disappears</Kicker>
            <h2 className="display-lg mt-5 text-3xl md:text-4xl lg:text-5xl">
              The work that shouldn&apos;t need a person.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">
              Most operations don&apos;t fail loudly. They leak — a missed reply,
              a retyped order, a report that arrives too late. We start by
              finding the leak.
            </p>
          </Reveal>

          <RevealGroup
            className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
            stagger={0.06}
          >
            {PROBLEMS.map((problem) => {
              const Icon = problem.icon;
              return (
                <RevealItem key={problem.title}>
                  <div className="border-t border-border pt-6">
                    <Icon
                      size={22}
                      strokeWidth={1.5}
                      className="text-accent-brand"
                      aria-hidden="true"
                    />
                    <h3 className="mt-5 text-lg font-medium md:text-xl">
                      {problem.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {problem.body}
                    </p>
                  </div>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </Section>

      {/* Solutions catalogue */}
      <Section>
        <div className="mx-auto max-w-[1600px]">
          <Reveal className="max-w-3xl">
            <Kicker>What we automate</Kicker>
            <h2 className="display-lg mt-5 text-3xl md:text-4xl lg:text-5xl">
              Solutions, not software.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">
              We don&apos;t sell a platform. We design the automation around how
              your business already works — and connect the tools you already
              use. These are the areas we work in most.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-x-16 md:grid-cols-2">
            {SOLUTIONS.map((solution, index) => {
              const Icon = solution.icon;
              return (
                <Reveal key={solution.title} delay={index * 0.03}>
                  <div className="border-t border-border py-8">
                    <div className="flex gap-4">
                      <Icon
                        size={22}
                        strokeWidth={1.5}
                        className="mt-1 shrink-0 text-accent-brand"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="mono-label text-subtle">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3 className="text-xl font-medium md:text-2xl">
                            {solution.title}
                          </h3>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-muted">
                          {solution.summary}
                        </p>
                        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                          {solution.items.map((item) => (
                            <li key={item} className="mono-label text-subtle">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted">
            Every automation is designed for your process. If your problem
            isn&apos;t listed, it doesn&apos;t mean it can&apos;t be built.
          </p>
        </div>
      </Section>

      {/* Interactive examples */}
      <Section id="examples" className="scroll-mt-24 bg-surface">
        <div className="mx-auto max-w-[1600px]">
          <Reveal className="max-w-3xl">
            <Kicker>Choose the problem</Kicker>
            <h2 className="display-lg mt-5 text-3xl md:text-4xl lg:text-5xl">
              See the system behind it.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">
              Pick the friction you recognise. Each example shows the sequence
              we would design, connect and test.
            </p>
          </Reveal>

          <div className="mt-12">
            <ProblemSelector />
          </div>
        </div>
      </Section>

      {/* Process */}
      <Section id="process" className="scroll-mt-24">
        <div className="mx-auto max-w-[1600px]">
          <Reveal className="max-w-3xl">
            <Kicker>How it works</Kicker>
            <h2 className="display-lg mt-5 text-3xl md:text-4xl lg:text-5xl">
              From friction to a system that runs.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">
              We don&apos;t start with tools. We start with the work, then
              design the smallest system that removes the friction.
            </p>
          </Reveal>

          <div className="relative mt-16">
            <SignalRail
              className="absolute left-5 right-5 top-5 hidden lg:block"
              flow={false}
              delay={0.35}
              endAt={0.95}
            />

            <RevealGroup
              className="relative grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6"
              stagger={0.08}
            >
              {PROCESS.map((step, index) => (
                <RevealItem key={step.title} distance={14}>
                  <div className="relative flex items-center gap-3">
                    <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-[6px] bg-surface mono-label text-foreground hairline">
                      {step.number}
                    </span>
                    <span
                      className="node-pulse h-1.5 w-1.5 rounded-full bg-accent-brand"
                      style={{ animationDelay: `${(index + 1) * 0.4}s` }}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mb-3 mt-6 text-xl md:text-2xl">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </Section>

      {/* Closing CTA */}
      <section className="section-spacing container-padding bg-foreground text-background">
        <div className="mx-auto grid max-w-[1600px] gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Kicker className="text-background/55">Start with the friction</Kicker>
            <h2 className="display-lg mt-5 text-3xl md:text-5xl lg:text-6xl">
              Bring us the work that keeps repeating.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed opacity-75 md:text-lg">
              Tell us where the day disappears. We&apos;ll map the workflow and
              show you what can run itself — before you commit to anything.
            </p>
          </div>
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <Button href="/contact" size="large">
              Discuss an Automation
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
