import { Metadata } from "next";
import { AutomationLandingPageView } from "@/components/automation-opportunity/AutomationLandingPageView";

export const metadata: Metadata = {
  title: "AI Automation Opportunity Finder & ROI Calculator | Anix AI",
  description:
    "Discover hidden automation opportunities in your business processes. Get AI-powered analysis, detailed ROI calculations, and implementation roadmaps in under 10 minutes.",
  openGraph: {
    title: "AI Automation Opportunity Finder & ROI Calculator | Anix AI",
    description:
      "Discover hidden automation opportunities in your business processes with AI-powered analysis and detailed ROI calculations.",
    type: "website",
  },
};

export default function AutomationOpportunityFinderPage() {
  return <AutomationLandingPageView />;
}