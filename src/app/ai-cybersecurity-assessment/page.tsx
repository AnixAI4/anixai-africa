import { Metadata } from "next";
import { CybersecurityLandingPageView } from "@/components/cybersecurity-assessment/CybersecurityLandingPageView";

export const metadata: Metadata = {
  title: "AI & LLM Cybersecurity Readiness Assessment | Anix AI",
  description:
    "In 3-5 minutes, assess your organization's cybersecurity posture for AI and LLM workloads. Get immediate insights on infrastructure security, access controls, data protection, governance, and incident response capabilities.",
  openGraph: {
    title: "AI & LLM Cybersecurity Readiness Assessment | Anix AI",
    description:
      "Evaluate your cybersecurity readiness for AI/LLM workloads across infrastructure, access controls, data protection, governance, and incident response.",
    type: "website",
  },
};

export default function AICybersecurityAssessmentPage() {
  return <CybersecurityLandingPageView />;
}
