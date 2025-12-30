import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Assessment Suite | AnixAI - Evaluate Your AI Readiness",
  description: "Comprehensive AI assessments for cybersecurity readiness, AI adoption planning, and automation opportunity discovery. Get actionable insights and strategic recommendations.",
  keywords: [
    "AI assessment",
    "cybersecurity assessment", 
    "AI readiness evaluation",
    "automation opportunities",
    "AI strategy planning",
    "digital transformation",
    "business process automation",
    "AI consulting"
  ],
  openGraph: {
    title: "AI Assessment Suite | AnixAI",
    description: "Evaluate your organization's AI readiness, security posture, and automation opportunities with our comprehensive assessment suite.",
    type: "website",
  },
};

export default function AIAssessmentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}