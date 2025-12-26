import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  AutomationOpportunityForm,
  AutomationAnalysisResult,
  AutomationOpportunity,
  ProcessInventoryItem,
  ROIAnalysis,
  ImplementationRoadmap,
  ExecutiveSummary,
  AutomationAnalysisResultSchema,
} from "@/types/automation-opportunity";

export class AIAnalysisService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private maxRetries: number = 3;
  private baseDelay: number = 1000; // 1 second base delay

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }

    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  }

  /**
   * Analyzes process data and generates comprehensive automation opportunities
   */
  async analyzeAutomationOpportunities(
    formData: AutomationOpportunityForm
  ): Promise<AutomationAnalysisResult> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const prompt = this.constructAnalysisPrompt(formData);
        const result = await this.callGeminiWithTimeout(prompt, 60000); // 60 second timeout
        const response = result.response.text();

        const analysisResult = this.parseAnalysisResponse(response, formData);

        // Validate the result against our schema
        const validatedResult =
          AutomationAnalysisResultSchema.parse(analysisResult);

        return validatedResult;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Unknown error");

        // Log the attempt
        console.warn(
          `AI analysis attempt ${attempt} failed:`,
          lastError.message
        );

        // Check if this is a retryable error
        if (!this.isRetryableError(lastError) || attempt === this.maxRetries) {
          break;
        }

        // Wait before retrying with exponential backoff
        const delay = this.calculateBackoffDelay(attempt);
        console.log(`Retrying in ${delay}ms...`);
        await this.sleep(delay);
      }
    }

    // All retries failed, throw a meaningful error
    const errorMessage = this.createMeaningfulErrorMessage(lastError);
    console.error("AI analysis failed after all retries:", errorMessage);
    throw new Error(errorMessage);
  }

  /**
   * Calls Gemini API with timeout handling
   */
  private async callGeminiWithTimeout(
    prompt: string,
    timeoutMs: number
  ): Promise<any> {
    return new Promise(async (resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`Gemini API request timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      try {
        const result = await this.model.generateContent(prompt);
        clearTimeout(timeoutId);
        resolve(result);
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }

  /**
   * Determines if an error is retryable
   */
  private isRetryableError(error: Error): boolean {
    const retryablePatterns = [
      /timeout/i,
      /network/i,
      /connection/i,
      /rate limit/i,
      /quota/i,
      /service unavailable/i,
      /internal server error/i,
      /502/,
      /503/,
      /504/,
    ];

    const nonRetryablePatterns = [
      /api key/i,
      /authentication/i,
      /authorization/i,
      /invalid request/i,
      /bad request/i,
      /400/,
      /401/,
      /403/,
    ];

    // Check for non-retryable errors first
    for (const pattern of nonRetryablePatterns) {
      if (pattern.test(error.message)) {
        return false;
      }
    }

    // Check for retryable errors
    for (const pattern of retryablePatterns) {
      if (pattern.test(error.message)) {
        return true;
      }
    }

    // Default to retryable for unknown errors
    return true;
  }

  /**
   * Calculates exponential backoff delay
   */
  private calculateBackoffDelay(attempt: number): number {
    // Exponential backoff: baseDelay * 2^(attempt-1) + jitter
    const exponentialDelay = this.baseDelay * Math.pow(2, attempt - 1);
    const jitter = Math.random() * 1000; // Add up to 1 second of jitter
    return Math.min(exponentialDelay + jitter, 30000); // Cap at 30 seconds
  }

  /**
   * Creates a meaningful error message for users
   */
  private createMeaningfulErrorMessage(error: Error | null): string {
    if (!error) {
      return "AI analysis failed due to an unknown error. Please try again later.";
    }

    const message = error.message.toLowerCase();

    if (message.includes("api key") || message.includes("authentication")) {
      return "AI service authentication failed. Please contact support.";
    }

    if (message.includes("timeout")) {
      return "AI analysis is taking longer than expected. Please try again with a simpler process description.";
    }

    if (message.includes("rate limit") || message.includes("quota")) {
      return "AI service is currently busy. Please try again in a few minutes.";
    }

    if (message.includes("network") || message.includes("connection")) {
      return "Network connection issue. Please check your internet connection and try again.";
    }

    if (
      message.includes("service unavailable") ||
      message.includes("502") ||
      message.includes("503") ||
      message.includes("504")
    ) {
      return "AI service is temporarily unavailable. Please try again in a few minutes.";
    }

    if (message.includes("invalid") || message.includes("bad request")) {
      return "Invalid process data provided. Please check your input and try again.";
    }

    // Generic fallback message
    return `AI analysis failed: ${error.message}. Please try again or contact support if the problem persists.`;
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Constructs the structured prompt for Gemini AI analysis
   */
  private constructAnalysisPrompt(formData: AutomationOpportunityForm): string {
    return `
You are an expert AI consultant specializing in business process automation and digital transformation. Analyze the following business process information and provide a comprehensive automation opportunity assessment.

**PROCESS INFORMATION:**
- Process Name: ${formData.processName}
- Process Owner: ${formData.processOwner}
- Industry: ${formData.industry}
- Company: ${formData.company}
- Trigger: ${formData.trigger}
- End Outcome: ${formData.endOutcome}

**PROCESS STEPS:**
${formData.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}

**VOLUME METRICS:**
- Frequency: ${formData.volumes.frequency}
- Volume: ${formData.volumes.volume} ${formData.volumes.unit}

**PEOPLE INVOLVED:**
- L1 Agents: ${formData.peopleInvolved.l1Agents || "Not specified"}
- L2 Agents: ${formData.peopleInvolved.l2Agents || "Not specified"}
- Average Time per Case: ${formData.peopleInvolved.avgTimePerCase} ${
      formData.peopleInvolved.timeUnit
    }
- Escalation Rate: ${formData.peopleInvolved.escalationRate || "Not specified"}%

**PAIN POINTS:**
${formData.painPoints
  .map((point, index) => `${index + 1}. ${point}`)
  .join("\n")}

**SYSTEMS USED:**
${formData.systemsUsed
  .map((system, index) => `${index + 1}. ${system}`)
  .join("\n")}

**ERROR/REWORK PERCENTAGE:** ${
      formData.errorReworkPercentage || "Not specified"
    }%

**CONSTRAINTS:**
${formData.constraints
  .map((constraint, index) => `${index + 1}. ${constraint}`)
  .join("\n")}

**BUDGET RANGE:** ${formData.budgetRange.currency} ${
      formData.budgetRange.min
    } - ${formData.budgetRange.max}

**ANALYSIS REQUIREMENTS:**
Please provide a comprehensive analysis in the following JSON format. Ensure all fields are populated with realistic, actionable insights:

{
  "processInventory": [
    {
      "processName": "string",
      "currentState": "detailed description of current process state",
      "painPoints": ["array of identified pain points"],
      "volumeMetrics": {
        "frequency": "daily|weekly|monthly",
        "volume": number,
        "unit": "string"
      },
      "resourceUtilization": {
        "l1Agents": number,
        "l2Agents": number,
        "avgTimePerCase": number,
        "timeUnit": "minutes|hours",
        "escalationRate": number
      }
    }
  ],
  "automationOpportunities": [
    {
      "processName": "string",
      "automationScore": "High|Medium|Low",
      "scoringFactors": {
        "repetitiveness": number (0-10),
        "ruleBasedDecisions": number (0-10),
        "dataAvailability": number (0-10),
        "technicalFeasibility": number (0-10),
        "businessImpact": number (0-10)
      },
      "recommendedTechnologies": [
        {
          "technology": "RPA|ML|NLP|Computer Vision|Workflow Automation|etc",
          "description": "detailed description",
          "applicability": "how it applies to this process",
          "estimatedEffort": "effort estimate",
          "vendors": ["suggested vendor tools"]
        }
      ],
      "estimatedEffort": "detailed effort estimate",
      "priority": number (1-10),
      "potentialImpact": "detailed impact description"
    }
  ],
  "roiAnalysis": {
    "scenarios": {
      "conservative": {
        "name": "Conservative",
        "timeSavings": {
          "hoursPerWeek": number,
          "hoursPerMonth": number,
          "hoursPerYear": number,
          "costSavingsPerYear": number
        },
        "costReduction": number,
        "qualityImprovement": {
          "errorReductionPercentage": number (0-100),
          "qualityImprovementScore": number (0-10),
          "customerSatisfactionImpact": "string description",
          "employeeSatisfactionImpact": "string description"
        },
        "implementationCost": number,
        "paybackPeriod": number (months),
        "netROI": number (percentage),
        "assumptions": ["array of assumptions"]
      },
      "expected": { /* same structure as conservative */ },
      "aggressive": { /* same structure as conservative */ }
    },
    "totalROIProjection": number,
    "recommendedScenario": "Conservative|Expected|Aggressive"
  },
  "implementationRoadmap": {
    "phases": [
      {
        "phase": "quick-wins|medium-term|long-term",
        "timeframe": "0-3 months|3-6 months|6-12 months",
        "opportunities": [
          {
            "processName": "string",
            "automationScore": "High|Medium|Low",
            "scoringFactors": {
              "repetitiveness": number (0-10),
              "ruleBasedDecisions": number (0-10),
              "dataAvailability": number (0-10),
              "technicalFeasibility": number (0-10),
              "businessImpact": number (0-10)
            },
            "recommendedTechnologies": [
              {
                "technology": "string",
                "description": "string",
                "applicability": "string",
                "estimatedEffort": "string",
                "vendors": ["array of strings"]
              }
            ],
            "estimatedEffort": "string",
            "priority": number (1-10),
            "potentialImpact": "string"
          }
        ],
        "dependencies": ["array of dependencies"],
        "resources": ["required resources"],
        "milestones": ["key milestones"]
      }
    ],
    "riskAssessment": {
      "technicalRisk": "Low|Medium|High",
      "operationalRisk": "Low|Medium|High", 
      "changeManagementRisk": "Low|Medium|High",
      "overallRisk": "Low|Medium|High",
      "mitigationStrategies": ["array of mitigation strategies"]
    },
    "changeManagement": {
      "trainingRequirements": ["training needs"],
      "communicationStrategy": ["communication approaches"],
      "stakeholderEngagement": ["engagement strategies"],
      "successFactors": ["critical success factors"]
    },
    "successMetrics": {
      "kpis": ["key performance indicators"],
      "measurementMethods": ["how to measure"],
      "targetValues": {"kpi": "target value"},
      "reviewFrequency": "review schedule"
    },
    "vendorRecommendations": [
      {
        "technology": "string",
        "description": "string", 
        "applicability": "string",
        "estimatedEffort": "string",
        "vendors": ["array of vendor names"]
      }
    ]
  },
  "executiveSummary": {
    "totalOpportunities": number,
    "highPriorityCount": number,
    "estimatedAnnualSavings": number,
    "recommendedStartingPoint": "where to start",
    "keyRecommendations": ["top recommendations"],
    "nextSteps": ["immediate next steps"]
  }
}

**IMPORTANT GUIDELINES:**
1. Base automation scores on repetitiveness, rule-based decisions, data availability, technical feasibility, and business impact
2. Recommend specific technologies (RPA, ML, NLP, Computer Vision, Workflow Automation) based on process characteristics
3. Provide realistic ROI calculations with clear assumptions
4. Create a phased implementation approach prioritizing quick wins
5. Include comprehensive risk assessment and mitigation strategies
6. Suggest specific vendor tools and platforms where applicable
7. Ensure all numeric values are realistic and based on industry standards
8. Make recommendations actionable and specific to the provided process information

Respond ONLY with the JSON object, no additional text or formatting.
`;
  }

  /**
   * Parses the AI response and structures it into our analysis result format
   */
  private parseAnalysisResponse(
    response: string,
    formData: AutomationOpportunityForm
  ): AutomationAnalysisResult {
    try {
      // Validate response is not empty
      if (!response || response.trim().length === 0) {
        throw new Error("Empty response received from AI service");
      }

      // Clean the response to extract JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.warn("No JSON found in AI response, using fallback structure");
        return this.createFallbackAnalysisResult(formData);
      }

      let parsedResponse: any;
      try {
        parsedResponse = JSON.parse(jsonMatch[0]);
      } catch (jsonError) {
        console.warn(
          "Invalid JSON in AI response, attempting to fix common issues"
        );
        // Try to fix common JSON issues
        const fixedJson = this.attemptJsonFix(jsonMatch[0]);
        try {
          parsedResponse = JSON.parse(fixedJson);
        } catch (fixError) {
          console.error("Could not fix JSON, using fallback structure");
          return this.createFallbackAnalysisResult(formData);
        }
      }

      // Validate that the parsed response has the expected structure
      if (!parsedResponse || typeof parsedResponse !== "object") {
        console.warn("Invalid response structure, using fallback");
        return this.createFallbackAnalysisResult(formData);
      }

      // Fix schema issues before validation
      parsedResponse = this.fixSchemaIssues(parsedResponse);

      // Generate unique ID and add metadata
      const analysisResult: AutomationAnalysisResult = {
        id: `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        processInventory: this.validateAndDefaultArray(
          parsedResponse.processInventory,
          "processInventory"
        ),
        automationOpportunities: this.validateAndDefaultArray(
          parsedResponse.automationOpportunities,
          "automationOpportunities"
        ),
        roiAnalysis: parsedResponse.roiAnalysis || this.getDefaultROIAnalysis(),
        implementationRoadmap:
          this.fixImplementationRoadmap(parsedResponse.implementationRoadmap) ||
          this.getDefaultRoadmap(),
        executiveSummary:
          parsedResponse.executiveSummary || this.getDefaultExecutiveSummary(),
        generatedAt: new Date().toISOString(),
        status: "completed",
      };

      return analysisResult;
    } catch (error) {
      console.error("Error parsing AI response:", error);
      console.warn("Creating fallback analysis result due to parsing error");
      return this.createFallbackAnalysisResult(formData);
    }
  }

  /**
   * Attempts to fix common JSON formatting issues
   */
  private attemptJsonFix(jsonString: string): string {
    let fixed = jsonString;

    // Fix trailing commas
    fixed = fixed.replace(/,(\s*[}\]])/g, "$1");

    // Fix unescaped quotes in strings (basic attempt)
    fixed = fixed.replace(
      /: "([^"]*)"([^",}\]]*)"([^",}\]]*)",/g,
      ': "$1\\"$2\\"$3",'
    );

    // Fix missing quotes around property names
    fixed = fixed.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');

    return fixed;
  }

  /**
   * Validates array fields and provides defaults if invalid
   */
  private validateAndDefaultArray(value: any, fieldName: string): any[] {
    if (Array.isArray(value) && value.length > 0) {
      return value;
    }

    console.warn(`Invalid or empty ${fieldName}, using default structure`);

    if (fieldName === "processInventory") {
      return [
        {
          processName: "Process Analysis Required",
          currentState: "Manual process requiring detailed analysis",
          painPoints: ["Requires detailed process mapping"],
          volumeMetrics: {
            frequency: "daily",
            volume: 1,
            unit: "processes",
          },
          resourceUtilization: {
            l1Agents: 1,
            l2Agents: 0,
            avgTimePerCase: 60,
            timeUnit: "minutes",
            escalationRate: 0,
          },
        },
      ];
    }

    if (fieldName === "automationOpportunities") {
      return [
        {
          processName: "Process Analysis Required",
          automationScore: "Medium",
          scoringFactors: {
            repetitiveness: 5,
            ruleBasedDecisions: 5,
            dataAvailability: 5,
            technicalFeasibility: 5,
            businessImpact: 5,
          },
          recommendedTechnologies: [
            {
              technology: "Process Analysis",
              description: "Detailed process analysis required",
              applicability: "Initial assessment needed",
              estimatedEffort: "1-2 weeks",
              vendors: ["Internal Analysis"],
            },
          ],
          estimatedEffort: "Analysis required",
          priority: 5,
          potentialImpact: "Requires detailed assessment",
        },
      ];
    }

    return [];
  }

  /**
   * Fixes common schema issues in the parsed response
   */
  private fixSchemaIssues(parsedResponse: any): any {
    // Fix vendorRecommendations if they're missing required fields
    if (parsedResponse.implementationRoadmap?.vendorRecommendations) {
      parsedResponse.implementationRoadmap.vendorRecommendations =
        parsedResponse.implementationRoadmap.vendorRecommendations.map(
          (vendor: any) => ({
            technology: vendor.technology || "Technology Assessment Required",
            description: vendor.description || "Detailed assessment needed",
            applicability: vendor.applicability || "Requires evaluation",
            estimatedEffort: vendor.estimatedEffort || "To be determined",
            vendors: vendor.vendors || [],
          })
        );
    }

    return parsedResponse;
  }

  /**
   * Fixes implementation roadmap structure issues
   */
  private fixImplementationRoadmap(roadmap: any): any {
    if (!roadmap || !roadmap.phases) {
      return null;
    }

    // Fix opportunities in each phase - convert strings to objects if needed
    roadmap.phases = roadmap.phases.map((phase: any) => {
      if (phase.opportunities) {
        phase.opportunities = phase.opportunities.map((opp: any) => {
          // If opportunity is a string, convert to object
          if (typeof opp === "string") {
            return {
              processName: opp,
              automationScore: "Medium" as const,
              scoringFactors: {
                repetitiveness: 5,
                ruleBasedDecisions: 5,
                dataAvailability: 5,
                technicalFeasibility: 5,
                businessImpact: 5,
              },
              recommendedTechnologies: [
                {
                  technology: "Process Automation",
                  description: "Automated workflow implementation",
                  applicability: "Suitable for repetitive tasks",
                  estimatedEffort: "2-4 weeks",
                  vendors: ["Various automation platforms"],
                },
              ],
              estimatedEffort: "2-4 weeks",
              priority: 5,
              potentialImpact: "Moderate efficiency improvement",
            };
          }
          return opp;
        });
      }
      return phase;
    });

    return roadmap;
  }

  /**
   * Creates a fallback analysis result when AI parsing fails
   */
  private createFallbackAnalysisResult(
    formData: AutomationOpportunityForm
  ): AutomationAnalysisResult {
    return {
      id: `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      processInventory: [
        {
          processName: formData.processName,
          currentState:
            "Process requires detailed analysis due to AI service limitations",
          painPoints:
            formData.painPoints.length > 0
              ? formData.painPoints
              : ["Manual process", "Time consuming"],
          volumeMetrics: {
            frequency: formData.volumes.frequency,
            volume: formData.volumes.volume,
            unit: formData.volumes.unit,
          },
          resourceUtilization: {
            l1Agents: formData.peopleInvolved.l1Agents || 1,
            l2Agents: formData.peopleInvolved.l2Agents || 0,
            avgTimePerCase: formData.peopleInvolved.avgTimePerCase,
            timeUnit: formData.peopleInvolved.timeUnit,
            escalationRate: formData.peopleInvolved.escalationRate || 0,
          },
        },
      ],
      automationOpportunities: [
        {
          processName: formData.processName,
          automationScore: "Medium",
          scoringFactors: {
            repetitiveness: 6,
            ruleBasedDecisions: 5,
            dataAvailability: 5,
            technicalFeasibility: 6,
            businessImpact: 6,
          },
          recommendedTechnologies: [
            {
              technology: "RPA",
              description: "Robotic Process Automation for repetitive tasks",
              applicability: "Suitable for rule-based operations",
              estimatedEffort: "3-6 months",
              vendors: ["UiPath", "Automation Anywhere", "Blue Prism"],
            },
          ],
          estimatedEffort: "Detailed analysis required for accurate estimation",
          priority: 5,
          potentialImpact: "Moderate efficiency improvements expected",
        },
      ],
      roiAnalysis: this.getDefaultROIAnalysis(),
      implementationRoadmap: this.getDefaultRoadmap(),
      executiveSummary: {
        totalOpportunities: 1,
        highPriorityCount: 0,
        estimatedAnnualSavings: 0,
        recommendedStartingPoint:
          "Conduct detailed process analysis to identify specific automation opportunities",
        keyRecommendations: [
          "Perform detailed process mapping and analysis",
          "Identify specific automation candidates",
          "Evaluate technology options based on process characteristics",
        ],
        nextSteps: [
          "Schedule detailed process analysis session",
          "Document current process workflows",
          "Assess technical feasibility and requirements",
        ],
      },
      generatedAt: new Date().toISOString(),
      status: "completed",
    };
  }

  /**
   * Provides default ROI analysis structure if AI response is incomplete
   */
  private getDefaultROIAnalysis(): ROIAnalysis {
    const defaultScenario = {
      name: "Conservative" as const,
      timeSavings: {
        hoursPerWeek: 0,
        hoursPerMonth: 0,
        hoursPerYear: 0,
        costSavingsPerYear: 0,
      },
      costReduction: 0,
      qualityImprovement: {
        errorReductionPercentage: 0,
        qualityImprovementScore: 0,
        customerSatisfactionImpact: "To be determined",
        employeeSatisfactionImpact: "To be determined",
      },
      implementationCost: 0,
      paybackPeriod: 0,
      netROI: 0,
      assumptions: ["Analysis requires more detailed process information"],
    };

    return {
      scenarios: {
        conservative: { ...defaultScenario, name: "Conservative" },
        expected: { ...defaultScenario, name: "Expected" },
        aggressive: { ...defaultScenario, name: "Aggressive" },
      },
      totalROIProjection: 0,
      recommendedScenario: "Conservative",
    };
  }

  /**
   * Provides default implementation roadmap if AI response is incomplete
   */
  private getDefaultRoadmap(): ImplementationRoadmap {
    return {
      phases: [
        {
          phase: "quick-wins",
          timeframe: "0-3 months",
          opportunities: [],
          dependencies: [],
          resources: [],
          milestones: [],
        },
      ],
      riskAssessment: {
        technicalRisk: "Medium",
        operationalRisk: "Medium",
        changeManagementRisk: "Medium",
        overallRisk: "Medium",
        mitigationStrategies: ["Detailed analysis required"],
      },
      changeManagement: {
        trainingRequirements: [],
        communicationStrategy: [],
        stakeholderEngagement: [],
        successFactors: [],
      },
      successMetrics: {
        kpis: [],
        measurementMethods: [],
        targetValues: {},
        reviewFrequency: "Monthly",
      },
      vendorRecommendations: [],
    };
  }

  /**
   * Provides default executive summary if AI response is incomplete
   */
  private getDefaultExecutiveSummary(): ExecutiveSummary {
    return {
      totalOpportunities: 0,
      highPriorityCount: 0,
      estimatedAnnualSavings: 0,
      recommendedStartingPoint: "Detailed process analysis required",
      keyRecommendations: ["Conduct detailed process assessment"],
      nextSteps: [
        "Gather additional process information",
        "Validate automation opportunities",
      ],
    };
  }

  /**
   * Validates that the analysis result contains all required components
   */
  validateAnalysisCompleteness(result: AutomationAnalysisResult): boolean {
    try {
      // Check that all main sections exist and have content
      const hasProcessInventory =
        result.processInventory && result.processInventory.length > 0;
      const hasAutomationOpportunities =
        result.automationOpportunities &&
        result.automationOpportunities.length > 0;
      const hasROIAnalysis =
        result.roiAnalysis &&
        result.roiAnalysis.scenarios &&
        result.roiAnalysis.scenarios.conservative &&
        result.roiAnalysis.scenarios.expected &&
        result.roiAnalysis.scenarios.aggressive;
      const hasRoadmap =
        result.implementationRoadmap &&
        result.implementationRoadmap.phases &&
        result.implementationRoadmap.phases.length > 0;
      const hasExecutiveSummary =
        result.executiveSummary &&
        result.executiveSummary.keyRecommendations &&
        result.executiveSummary.keyRecommendations.length > 0;

      return (
        hasProcessInventory &&
        hasAutomationOpportunities &&
        hasROIAnalysis &&
        hasRoadmap &&
        hasExecutiveSummary
      );
    } catch (error) {
      console.error("Error validating analysis completeness:", error);
      return false;
    }
  }
}

export default AIAnalysisService;
