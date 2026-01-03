"use client";

import { AutomationOpportunityForm } from "@/components/automation-opportunity/AutomationOpportunityForm";
import { createContextMenuHandler } from "@/lib/context-menu";

export default function AutomationOpportunityStartPage() {
  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen" onContextMenu={createContextMenuHandler()}>
      <div className="container px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              AI Automation Opportunity Finder
            </h1>
            <p className="text-muted-foreground">
              Provide details about your business process to discover automation 
              opportunities with detailed ROI analysis and implementation roadmap
            </p>
          </div>
          <AutomationOpportunityForm />
        </div>
      </div>
    </section>
  );
}