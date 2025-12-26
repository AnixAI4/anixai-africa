// TypeScript interfaces for AI Automation Opportunity Finder
import { z } from "zod";

export type AutomationRole =
  | "CXO"
  | "CTO_CIO"
  | "DIRECTOR"
  | "HEAD_OF_AI_DIGITAL"
  | "ENTERPRISE_ARCHITECT"
  | "PROCESS_OWNER"
  | "BUSINESS_ANALYST"
  | "OTHER";

export type AutomationIndustry =
  | "TELECOM"
  | "BFSI"
  | "MANUFACTURING"
  | "EDUCATION"
  | "GOVERNMENT"
  | "HEALTHCARE"
  | "LOGISTICS"
  | "TECHNOLOGY"
  | "OTHER";

export type BudgetRange = {
  min: number;
  max: number;
  currency: string;
};

export type ProcessVolumes = {
  frequency: 'daily' | 'weekly' | 'monthly';
  volume: number;
  unit: string;
};

export type PeopleInvolved = {
  l1Agents?: number;
  l2Agents?: number;
  avgTimePerCase: number;
  timeUnit: 'minutes' | 'hours';
  escalationRate?: number;
};

export type AutomationScore = 'High' | 'Medium' | 'Low';

export type ImplementationPhase = 'quick-wins' | 'medium-term' | 'long-term';

export type RiskLevel = 'Low' | 'Medium' | 'High';

// Main form interface
export interface AutomationOpportunityForm {
  // Contact Information
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: AutomationRole;
  industry: AutomationIndustry;
  
  // Process Information (10 required fields)
  processName: string;
  processOwner: string;
  trigger: string;
  endOutcome: string;
  steps: string[]; // 5-15 bullet points
  volumes: ProcessVolumes;
  peopleInvolved: PeopleInvolved;
  painPoints: string[];
  systemsUsed: string[];
  errorReworkPercentage?: number;
  constraints: string[];
  budgetRange: BudgetRange;
}

// Process inventory and analysis results
export interface ProcessInventoryItem {
  processName: string;
  currentState: string;
  painPoints: string[];
  volumeMetrics: ProcessVolumes;
  resourceUtilization: PeopleInvolved;
}

export interface ScoringFactors {
  repetitiveness: number;
  ruleBasedDecisions: number;
  dataAvailability: number;
  technicalFeasibility: number;
  businessImpact: number;
}

export interface TechnologyRecommendation {
  technology: string;
  description: string;
  applicability: string;
  estimatedEffort: string;
  vendors?: string[];
}

export interface AutomationOpportunity {
  processName: string;
  automationScore: AutomationScore;
  scoringFactors: ScoringFactors;
  recommendedTechnologies: TechnologyRecommendation[];
  estimatedEffort: string;
  priority: number;
  potentialImpact: string;
}

// ROI Analysis interfaces
export interface TimeSavings {
  hoursPerWeek: number;
  hoursPerMonth: number;
  hoursPerYear: number;
  costSavingsPerYear: number;
}

export interface QualityMetrics {
  errorReductionPercentage: number;
  qualityImprovementScore: number;
  customerSatisfactionImpact: string;
  employeeSatisfactionImpact: string;
}

export interface ROIScenario {
  name: 'Conservative' | 'Expected' | 'Aggressive';
  timeSavings: TimeSavings;
  costReduction: number;
  qualityImprovement: QualityMetrics;
  implementationCost: number;
  paybackPeriod: number; // in months
  netROI: number; // percentage
  assumptions: string[];
}

export interface ROIAnalysis {
  scenarios: {
    conservative: ROIScenario;
    expected: ROIScenario;
    aggressive: ROIScenario;
  };
  totalROIProjection: number;
  recommendedScenario: 'Conservative' | 'Expected' | 'Aggressive';
}

// Implementation roadmap interfaces
export interface RiskAssessment {
  technicalRisk: RiskLevel;
  operationalRisk: RiskLevel;
  changeManagementRisk: RiskLevel;
  overallRisk: RiskLevel;
  mitigationStrategies: string[];
}

export interface ChangeManagementRecommendation {
  trainingRequirements: string[];
  communicationStrategy: string[];
  stakeholderEngagement: string[];
  successFactors: string[];
}

export interface SuccessMetrics {
  kpis: string[];
  measurementMethods: string[];
  targetValues: { [key: string]: string };
  reviewFrequency: string;
}

export interface RoadmapPhase {
  phase: ImplementationPhase;
  timeframe: string;
  opportunities: AutomationOpportunity[];
  dependencies: string[];
  resources: string[];
  milestones: string[];
}

export interface ImplementationRoadmap {
  phases: RoadmapPhase[];
  riskAssessment: RiskAssessment;
  changeManagement: ChangeManagementRecommendation;
  successMetrics: SuccessMetrics;
  vendorRecommendations: TechnologyRecommendation[];
}

// Executive summary interface
export interface ExecutiveSummary {
  totalOpportunities: number;
  highPriorityCount: number;
  estimatedAnnualSavings: number;
  recommendedStartingPoint: string;
  keyRecommendations: string[];
  nextSteps: string[];
}

// Main analysis result interface
export interface AutomationAnalysisResult {
  id: string;
  processInventory: ProcessInventoryItem[];
  automationOpportunities: AutomationOpportunity[];
  roiAnalysis: ROIAnalysis;
  implementationRoadmap: ImplementationRoadmap;
  executiveSummary: ExecutiveSummary;
  generatedAt: string;
  status: 'processing' | 'completed' | 'failed';
}

// API interfaces
export interface SubmissionRequest {
  formData: AutomationOpportunityForm;
}

export interface SubmissionResponse {
  id: string;
  status: 'success' | 'error';
  message?: string;
}

export interface ResultsResponse {
  analysis: AutomationAnalysisResult;
  generatedAt: string;
  status: 'completed' | 'processing' | 'failed';
}

// Database model interface (for Prisma integration)
export interface AutomationAnalysisData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  
  // Contact Information
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  industry: string;
  
  // Process and Analysis Data (stored as JSON)
  processData: any; // Will be AutomationOpportunityForm
  analysisResults: any; // Will be AutomationAnalysisResult
  
  // Status and Metadata
  status: string;
  processingStartedAt?: Date;
  processingCompletedAt?: Date;
}

// Zod validation schemas
export const ProcessVolumesSchema = z.object({
  frequency: z.enum(['daily', 'weekly', 'monthly']),
  volume: z.number().min(1, "Volume must be at least 1"),
  unit: z.string().min(1, "Unit is required"),
});

export const PeopleInvolvedSchema = z.object({
  l1Agents: z.number().min(0).optional(),
  l2Agents: z.number().min(0).optional(),
  avgTimePerCase: z.number().min(1, "Average time per case must be at least 1"),
  timeUnit: z.enum(['minutes', 'hours']),
  escalationRate: z.number().min(0).max(100).optional(),
});

export const BudgetRangeSchema = z.object({
  min: z.number().min(0, "Minimum budget must be non-negative"),
  max: z.number().min(0, "Maximum budget must be non-negative"),
  currency: z.string().min(1, "Currency is required"),
}).refine((data) => data.max >= data.min, {
  message: "Maximum budget must be greater than or equal to minimum budget",
  path: ["max"],
});

export const AutomationOpportunityFormSchema = z.object({
  // Contact Information
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  company: z.string().min(1, "Company name is required"),
  role: z.enum([
    "CXO",
    "CTO_CIO", 
    "DIRECTOR",
    "HEAD_OF_AI_DIGITAL",
    "ENTERPRISE_ARCHITECT",
    "PROCESS_OWNER",
    "BUSINESS_ANALYST",
    "OTHER",
  ]),
  industry: z.enum([
    "TELECOM",
    "BFSI",
    "MANUFACTURING", 
    "EDUCATION",
    "GOVERNMENT",
    "HEALTHCARE",
    "LOGISTICS",
    "TECHNOLOGY",
    "OTHER",
  ]),
  
  // Process Information (10 required fields)
  processName: z.string().min(1, "Process name is required"),
  processOwner: z.string().min(1, "Process owner is required"),
  trigger: z.string().min(1, "Process trigger is required"),
  endOutcome: z.string().min(1, "End outcome is required"),
  steps: z.array(z.string().min(1, "Step cannot be empty"))
    .min(5, "At least 5 process steps are required")
    .max(15, "Maximum 15 process steps allowed"),
  volumes: ProcessVolumesSchema,
  peopleInvolved: PeopleInvolvedSchema,
  painPoints: z.array(z.string().min(1, "Pain point cannot be empty"))
    .min(1, "At least one pain point is required"),
  systemsUsed: z.array(z.string().min(1, "System name cannot be empty"))
    .min(1, "At least one system is required"),
  errorReworkPercentage: z.number().min(0).max(100).optional(),
  constraints: z.array(z.string().min(1, "Constraint cannot be empty")),
  budgetRange: BudgetRangeSchema,
});

export const ScoringFactorsSchema = z.object({
  repetitiveness: z.number().min(0).max(10),
  ruleBasedDecisions: z.number().min(0).max(10),
  dataAvailability: z.number().min(0).max(10),
  technicalFeasibility: z.number().min(0).max(10),
  businessImpact: z.number().min(0).max(10),
});

export const TechnologyRecommendationSchema = z.object({
  technology: z.string().min(1, "Technology name is required"),
  description: z.string().min(1, "Description is required"),
  applicability: z.string().min(1, "Applicability is required"),
  estimatedEffort: z.string().min(1, "Estimated effort is required"),
  vendors: z.array(z.string()).optional(),
});

export const AutomationOpportunitySchema = z.object({
  processName: z.string().min(1, "Process name is required"),
  automationScore: z.enum(['High', 'Medium', 'Low']),
  scoringFactors: ScoringFactorsSchema,
  recommendedTechnologies: z.array(TechnologyRecommendationSchema),
  estimatedEffort: z.string().min(1, "Estimated effort is required"),
  priority: z.number().min(1, "Priority must be at least 1"),
  potentialImpact: z.string().min(1, "Potential impact is required"),
});

export const TimeSavingsSchema = z.object({
  hoursPerWeek: z.number().min(0),
  hoursPerMonth: z.number().min(0),
  hoursPerYear: z.number().min(0),
  costSavingsPerYear: z.number().min(0),
});

export const QualityMetricsSchema = z.object({
  errorReductionPercentage: z.number().min(0).max(100),
  qualityImprovementScore: z.number().min(0).max(10),
  customerSatisfactionImpact: z.string().min(1, "Customer satisfaction impact is required"),
  employeeSatisfactionImpact: z.string().min(1, "Employee satisfaction impact is required"),
});

export const ROIScenarioSchema = z.object({
  name: z.enum(['Conservative', 'Expected', 'Aggressive']),
  timeSavings: TimeSavingsSchema,
  costReduction: z.number().min(0),
  qualityImprovement: QualityMetricsSchema,
  implementationCost: z.number().min(0),
  paybackPeriod: z.number().min(0),
  netROI: z.number(),
  assumptions: z.array(z.string().min(1, "Assumption cannot be empty")),
});

export const ROIAnalysisSchema = z.object({
  scenarios: z.object({
    conservative: ROIScenarioSchema,
    expected: ROIScenarioSchema,
    aggressive: ROIScenarioSchema,
  }),
  totalROIProjection: z.number(),
  recommendedScenario: z.enum(['Conservative', 'Expected', 'Aggressive']),
});

export const RiskAssessmentSchema = z.object({
  technicalRisk: z.enum(['Low', 'Medium', 'High']),
  operationalRisk: z.enum(['Low', 'Medium', 'High']),
  changeManagementRisk: z.enum(['Low', 'Medium', 'High']),
  overallRisk: z.enum(['Low', 'Medium', 'High']),
  mitigationStrategies: z.array(z.string().min(1, "Mitigation strategy cannot be empty")),
});

export const ChangeManagementRecommendationSchema = z.object({
  trainingRequirements: z.array(z.string().min(1, "Training requirement cannot be empty")),
  communicationStrategy: z.array(z.string().min(1, "Communication strategy cannot be empty")),
  stakeholderEngagement: z.array(z.string().min(1, "Stakeholder engagement cannot be empty")),
  successFactors: z.array(z.string().min(1, "Success factor cannot be empty")),
});

export const SuccessMetricsSchema = z.object({
  kpis: z.array(z.string().min(1, "KPI cannot be empty")),
  measurementMethods: z.array(z.string().min(1, "Measurement method cannot be empty")),
  targetValues: z.record(z.string(), z.string()),
  reviewFrequency: z.string().min(1, "Review frequency is required"),
});

export const RoadmapPhaseSchema = z.object({
  phase: z.enum(['quick-wins', 'medium-term', 'long-term']),
  timeframe: z.string().min(1, "Timeframe is required"),
  opportunities: z.array(AutomationOpportunitySchema),
  dependencies: z.array(z.string()),
  resources: z.array(z.string()),
  milestones: z.array(z.string()),
});

export const ImplementationRoadmapSchema = z.object({
  phases: z.array(RoadmapPhaseSchema),
  riskAssessment: RiskAssessmentSchema,
  changeManagement: ChangeManagementRecommendationSchema,
  successMetrics: SuccessMetricsSchema,
  vendorRecommendations: z.array(TechnologyRecommendationSchema),
});

export const ExecutiveSummarySchema = z.object({
  totalOpportunities: z.number().min(0),
  highPriorityCount: z.number().min(0),
  estimatedAnnualSavings: z.number().min(0),
  recommendedStartingPoint: z.string().min(1, "Recommended starting point is required"),
  keyRecommendations: z.array(z.string().min(1, "Key recommendation cannot be empty")),
  nextSteps: z.array(z.string().min(1, "Next step cannot be empty")),
});

export const ProcessInventoryItemSchema = z.object({
  processName: z.string().min(1, "Process name is required"),
  currentState: z.string().min(1, "Current state is required"),
  painPoints: z.array(z.string().min(1, "Pain point cannot be empty")),
  volumeMetrics: ProcessVolumesSchema,
  resourceUtilization: PeopleInvolvedSchema,
});

export const AutomationAnalysisResultSchema = z.object({
  id: z.string().min(1, "ID is required"),
  processInventory: z.array(ProcessInventoryItemSchema),
  automationOpportunities: z.array(AutomationOpportunitySchema),
  roiAnalysis: ROIAnalysisSchema,
  implementationRoadmap: ImplementationRoadmapSchema,
  executiveSummary: ExecutiveSummarySchema,
  generatedAt: z.string().min(1, "Generated at timestamp is required"),
  status: z.enum(['processing', 'completed', 'failed']),
});

// API request/response schemas
export const SubmissionRequestSchema = z.object({
  formData: AutomationOpportunityFormSchema,
});

export const SubmissionResponseSchema = z.object({
  id: z.string().min(1, "ID is required"),
  status: z.enum(['success', 'error']),
  message: z.string().optional(),
});

export const ResultsResponseSchema = z.object({
  analysis: AutomationAnalysisResultSchema,
  generatedAt: z.string().min(1, "Generated at timestamp is required"),
  status: z.enum(['completed', 'processing', 'failed']),
});

// Type inference from Zod schemas
export type AutomationOpportunityFormInput = z.infer<typeof AutomationOpportunityFormSchema>;
export type AutomationAnalysisResultInput = z.infer<typeof AutomationAnalysisResultSchema>;
export type SubmissionRequestInput = z.infer<typeof SubmissionRequestSchema>;
export type SubmissionResponseInput = z.infer<typeof SubmissionResponseSchema>;
export type ResultsResponseInput = z.infer<typeof ResultsResponseSchema>;