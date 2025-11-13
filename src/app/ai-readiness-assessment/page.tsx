import { Metadata } from "next";
import { LandingPageView } from "@/components/assessment/LandingPageView";

export const metadata: Metadata = {
  title: "AI & GenAI Readiness Assessment | Anix AI",
  description:
    "In under 3 minutes, this free assessment benchmarks your AI & GenAI readiness across strategy, data, technology, people, and governance — and gives you immediate, tailored recommendations for your next 90 days.",
  openGraph: {
    title: "AI & GenAI Readiness Assessment | Anix AI",
    description:
      "In under 3 minutes, this free assessment benchmarks your AI & GenAI readiness across strategy, data, technology, people, and governance.",
    type: "website",
  },
};

export default function AIReadinessAssessmentPage() {
  // A/B testable headlines - using readiness variant by default
  const headlineVariant = "readiness"; // Can be changed to "frustration" for A/B testing
  
  return <LandingPageView headlineVariant={headlineVariant} />;
}
