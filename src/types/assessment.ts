export type Segment = "RED" | "AMBER" | "GREEN";

export type Role =
  | "CXO"
  | "CTO_CIO"
  | "DIRECTOR"
  | "HEAD_OF_AI_DIGITAL"
  | "ENTERPRISE_ARCHITECT"
  | "OTHER";

export type Industry =
  | "TELECOM"
  | "BFSI"
  | "MANUFACTURING"
  | "EDUCATION"
  | "GOVERNMENT"
  | "LOGISTICS"
  | "OTHER";

export type CurrentReality =
  | "JUST_EXPLORING"
  | "FEW_PILOTS"
  | "SOME_IN_PRODUCTION"
  | "CORE_PRODUCTS_PROCESSES"
  | "AI_NATIVE";

export type DesiredReality =
  | "CLEAR_STRATEGY"
  | "THREE_TO_FIVE_SOLUTIONS"
  | "CENTER_OF_EXCELLENCE"
  | "MULTI_AGENT_AUTOMATION"
  | "AI_NATIVE_ORGANISATION";

export type PreferredSolution =
  | "SELF_PACED_PLAYBOOKS"
  | "EXECUTIVE_WORKSHOPS"
  | "HANDS_ON_CONSULTING"
  | "END_TO_END_PROGRAMME"
  | "NOT_SURE";

export interface AssessmentFormData {
  // Contact Information
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: Role;
  industry: Industry;
  marketingConsent: boolean;

  // Q1-Q10 Scores (1-5 scale)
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

  // Additional Questions
  currentReality: CurrentReality;
  desiredReality: DesiredReality;
  obstacles: string[];
  preferredSolution: PreferredSolution;
  openComments?: string;
}

export interface AssessmentResults {
  id: string;
  totalScore: number;
  scorePercentage: number;
  segment: Segment;
}

export interface SegmentContent {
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


