"use client";

import { AssessmentForm } from "@/components/assessment/AssessmentForm";

import { createContextMenuHandler } from "@/lib/context-menu";

export default function AssessmentStartPage() {
  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen" onContextMenu={createContextMenuHandler()}>
      <div className="container px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              AI & GenAI Readiness Assessment
            </h1>
            <p className="text-muted-foreground">
              Answer 15 questions to get your personalized readiness score and
              recommendations
            </p>
          </div>
          <AssessmentForm />
        </div>
      </div>
    </section>
  );
}


