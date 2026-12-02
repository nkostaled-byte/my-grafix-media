"use client";

import { useState } from "react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Database,
  Download,
  FileBarChart,
  FileText,
  Headset,
  Inbox,
  Mail,
  MessageSquare,
  Package,
  Receipt,
  ScanLine,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Target,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import {
  AutomationWorkflow,
  type WorkflowStage,
} from "@/components/motion/AutomationWorkflow";
import { cn } from "@/lib/utils";

type Problem = {
  id: string;
  tab: string;
  title: string;
  icon: LucideIcon;
  summary: string;
  outcome: string;
  stages: WorkflowStage[];
};

/**
 * Six operating problems, each mapped onto the same six-node workflow the
 * hero uses: a trigger, a capture step, a system of record, then two parallel
 * outputs and a completion. Reusing the graph keeps every example in the same
 * visual language instead of inventing a new diagram per problem.
 */
const PROBLEMS: Problem[] = [
  {
    id: "enquiries",
    tab: "Enquiries",
    title: "Enquiries go cold",
    icon: Inbox,
    summary:
      "A lead arrives while the team is busy. By the time someone replies, the moment has passed.",
    outcome:
      "Every enquiry is captured, qualified and answered — before it has a chance to go cold.",
    stages: [
      { label: "New enquiry", icon: UserPlus },
      { label: "Capture details", icon: FileText },
      { label: "Qualify & save", icon: Database },
      { label: "Automated email", icon: Mail },
      { label: "Team notification", icon: Bell },
      { label: "Completed", icon: CheckCircle2 },
    ],
  },
  {
    id: "orders",
    tab: "Orders",
    title: "Orders are retyped",
    icon: ShoppingCart,
    summary:
      "An order comes in through the shop, then gets copied into a spreadsheet, an invoice and a courier booking.",
    outcome:
      "One order flows through payment, fulfilment and confirmation without being retyped.",
    stages: [
      { label: "New order", icon: ShoppingCart },
      { label: "Verify payment", icon: CreditCard },
      { label: "Order system", icon: Package },
      { label: "Customer confirmation", icon: Mail },
      { label: "Fulfilment alert", icon: Bell },
      { label: "Completed", icon: CheckCircle2 },
    ],
  },
  {
    id: "support",
    tab: "Support",
    title: "Customers wait for answers",
    icon: Headset,
    summary:
      "Routine questions queue behind work that actually needs a person, and the same answers are typed again and again.",
    outcome:
      "Common questions are answered instantly. Anything sensitive reaches a human with the full context.",
    stages: [
      { label: "Question received", icon: MessageSquare },
      { label: "Intent classified", icon: Target },
      { label: "Knowledge base", icon: BookOpen },
      { label: "Draft reply", icon: Mail },
      { label: "Escalate to human", icon: Bell },
      { label: "Resolved", icon: CheckCircle2 },
    ],
  },
  {
    id: "bookings",
    tab: "Bookings",
    title: "Appointments slip",
    icon: CalendarClock,
    summary:
      "Bookings live in one place, calendars in another, and reminders only happen when someone remembers.",
    outcome:
      "Bookings land in the calendar, customers get reminded, and the team sees the day clearly.",
    stages: [
      { label: "Booking request", icon: CalendarPlus },
      { label: "Check availability", icon: CalendarCheck },
      { label: "Book the slot", icon: CalendarClock },
      { label: "Confirmation", icon: Mail },
      { label: "Reminder", icon: Bell },
      { label: "Completed", icon: CheckCircle2 },
    ],
  },
  {
    id: "admin",
    tab: "Admin",
    title: "Admin eats the week",
    icon: Receipt,
    summary:
      "Invoices, quotes and follow-ups are rebuilt by hand every time, and nothing is filed where it can be found.",
    outcome:
      "Paperwork is captured, approved and filed without anyone retyping it.",
    stages: [
      { label: "Invoice received", icon: Receipt },
      { label: "Capture details", icon: ScanLine },
      { label: "Approval", icon: ShieldCheck },
      { label: "Payment scheduled", icon: CreditCard },
      { label: "Finance notified", icon: Bell },
      { label: "Reconciled", icon: CheckCircle2 },
    ],
  },
  {
    id: "reporting",
    tab: "Reporting",
    title: "Reporting is manual",
    icon: BarChart3,
    summary:
      "The numbers live in five tools. By the time the report is assembled, the decision has moved on.",
    outcome:
      "A clear report is assembled and delivered on schedule, from live data.",
    stages: [
      { label: "Data sources", icon: Database },
      { label: "Collect data", icon: Download },
      { label: "Clean & combine", icon: SlidersHorizontal },
      { label: "Report built", icon: FileBarChart },
      { label: "Team notified", icon: Bell },
      { label: "Ready", icon: CheckCircle2 },
    ],
  },
];

export function ProblemSelector() {
  const [active, setActive] = useState(0);
  const problem = PROBLEMS[active];

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a business problem">
        {PROBLEMS.map((item, index) => {
          const Icon = item.icon;
          const isActive = index === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={isActive}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm transition-colors duration-200",
                isActive
                  ? "bg-foreground text-background"
                  : "bg-surface text-muted hairline hover:text-foreground hover:hairline-strong"
              )}
            >
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
              {item.tab}
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="mono-label text-subtle">Example workflow</p>
          <h3 className="display-lg mt-3 text-2xl md:text-3xl">
            {problem.title}
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
            {problem.summary}
          </p>

          <div className="mt-8 border-t border-border pt-6">
            <p className="mono-label text-subtle">What changes</p>
            <p className="mt-2 text-sm leading-relaxed text-foreground md:text-base">
              {problem.outcome}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <AutomationWorkflow
            key={problem.id}
            stages={problem.stages}
            ariaLabel={`Animated example workflow for ${problem.title.toLowerCase()}: ${problem.stages
              .map((stage) => stage.label)
              .join(", ")}.`}
          />
        </div>
      </div>
    </div>
  );
}
