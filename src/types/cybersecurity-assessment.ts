// src/types/cybersecurity-assessment.ts

export type CyberSegment = "RED" | "AMBER" | "GREEN";

export type CyberRole =
  | "CXO"
  | "CTO_CIO"
  | "CISO"
  | "DIRECTOR"
  | "SECURITY_DIRECTOR"
  | "HEAD_OF_AI_DIGITAL"
  | "ENTERPRISE_ARCHITECT"
  | "OTHER";

export type CyberIndustry =
  | "TELECOM"
  | "BFSI"
  | "MANUFACTURING"
  | "EDUCATION"
  | "GOVERNMENT"
  | "HEALTHCARE"
  | "TECHNOLOGY"
  | "OTHER";

export interface CybersecurityAssessmentFormData {
  // Contact Information
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: CyberRole;
  industry: CyberIndustry;

  // Q1-Q15 Scores (1-4 scale)
  q1Score: number;
  q2Score: number;
  q3Score: number;
  q4Score: number;
  q5Score: number;
  q6Score: number;
  q7Score: number;
  q8Score: number;
  q9Score: number;
  q10Score: number;
  q11Score: number;
  q12Score: number;
  q13Score: number;
  q14Score: number;
  q15Score: number;

  // Optional Comments
  openComments?: string;
}

export interface CybersecurityAssessmentResults {
  id: string;
  totalScore: number;
  scorePercentage: number;
  segment: CyberSegment;
}

export interface CyberSegmentContent {
  headline: string;
  message: string;
  insights: string[];
  recommendations: string[];
  primaryCTA: {
    text: string;
    href: string;
  };
  secondaryCTA: {
    text: string;
    href: string;
  };
}
