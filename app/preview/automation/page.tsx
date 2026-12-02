import type { Metadata } from "next";
import { AutomationWorkflow } from "@/components/motion/AutomationWorkflow";

export const metadata: Metadata = {
  title: "Business automation visual",
  robots: { index: false, follow: false },
};

/**
 * Temporary preview route for the standalone visual. Not linked from the
 * site and excluded from indexing. Delete this folder when the component
 * has been placed where it belongs.
 */
export default function AutomationPreviewPage() {
  return (
    <main className="container-padding bg-background pb-24 pt-32 md:pb-32">
      <div className="mx-auto max-w-[1200px]">
        <p className="kicker mb-4 text-subtle">Preview</p>
        <h1 className="display-lg mb-10 text-3xl md:text-4xl">
          Business automation visual
        </h1>
        <AutomationWorkflow />
      </div>
    </main>
  );
}
