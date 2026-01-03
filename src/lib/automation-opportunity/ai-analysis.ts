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
    console.log("Starting AI analysis with improved prompt for 5 opportunities");
    
    try {
      const prompt = this.constructAnalysisPrompt(formData);
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();

      const analysisResult = this.parseAnalysisResponse(response, formData);
      const validatedResult = AutomationAnalysisResultSchema.parse(analysisResult);

      console.log("AI analysis completed successfully");
      return validatedResult;
    } catch (error) {
      console.warn("AI analysis failed, using enhanced fallback analysis:", error);
      return this.generateFallbackAnalysis(formData);
    }
  }

  /**
   * Optional AI-enhanced analysis (slower but more detailed)
   */
  async analyzeAutomationOpportunitiesWithAI(
    formData: AutomationOpportunityForm
  ): Promise<AutomationAnalysisResult> {
    // Use a much simpler, chatbot-style prompt for faster AI response
    const simplePrompt = `
Analyze this business process for automation opportunities:

Process: ${formData.processName}
Steps: ${formData.steps.length} steps
Volume: ${formData.volumes.volume} ${formData.volumes.unit} ${formData.volumes.frequency}
Time per case: ${formData.peopleInvolved.avgTimePerCase} ${formData.peopleInvolved.timeUnit}
Main pain points: ${formData.painPoints.slice(0, 3).join(', ')}

Provide a brief automation assessment with:
1. Automation potential (High/Medium/Low)
2. Recommended technology (RPA, Workflow, AI, etc.)
3. Expected time savings percentage
4. Implementation effort estimate

Keep response under 200 words.`;

    try {
      const result = await this.callGeminiWithTimeout(simplePrompt, 10000); // 10 second timeout
      const aiResponse = result.response.text();
      
      // Enhance the fallback analysis with AI insights
      const fallbackAnalysis = this.generateFallbackAnalysis(formData);
      
      // Add AI insights to the executive summary
      fallbackAnalysis.executiveSummary.keyRecommendations.unshift(
        `AI Insight: ${aiResponse.substring(0, 200)}...`
      );
      
      return fallbackAnalysis;
    } catch (error) {
      console.warn("AI enhancement failed, using standard analysis:", error);
      return this.generateFallbackAnalysis(formData);
    }
  }
  private generateFallbackAnalysis(formData: AutomationOpportunityForm): AutomationAnalysisResult {
    console.log("Generating fallback analysis for form data");
    
    // Calculate automation scores based on process characteristics
    const processComplexity = this.calculateProcessComplexity(formData);
    const automationPotential = this.calculateAutomationPotential(formData);
    
    const fallbackAnalysis: AutomationAnalysisResult = {
      id: `fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      processInventory: [{
        processName: formData.processName,
        currentState: `Current ${formData.processName} process involves ${formData.steps.length} steps with ${formData.volumes.volume} ${formData.volumes.unit} processed ${formData.volumes.frequency}.`,
        painPoints: formData.painPoints.length > 0 ? formData.painPoints : ["Manual processing inefficiencies", "Time-consuming repetitive tasks"],
        volumeMetrics: formData.volumes,
        resourceUtilization: formData.peopleInvolved
      }],
      automationOpportunities: this.generateFallbackOpportunities(formData, automationPotential),
      roiAnalysis: this.generateFallbackROI(formData, automationPotential),
      implementationRoadmap: this.generateFallbackRoadmap(formData, automationPotential),
      executiveSummary: this.generateFallbackExecutiveSummary(formData, automationPotential),
      generatedAt: new Date().toISOString(),
      status: 'completed'
    };

    return fallbackAnalysis;
  }

  /**
   * Calculate process complexity score (1-10)
   */
  private calculateProcessComplexity(formData: AutomationOpportunityForm): number {
    let complexity = 5; // Base complexity
    
    // More steps = higher complexity
    if (formData.steps.length > 10) complexity += 2;
    else if (formData.steps.length > 7) complexity += 1;
    else if (formData.steps.length < 5) complexity -= 1;
    
    // More systems = higher complexity
    if (formData.systemsUsed.length > 5) complexity += 2;
    else if (formData.systemsUsed.length > 3) complexity += 1;
    
    // More pain points = higher complexity
    if (formData.painPoints.length > 3) complexity += 1;
    
    // Error rate affects complexity
    if (formData.errorReworkPercentage && formData.errorReworkPercentage > 15) complexity += 1;
    
    return Math.min(Math.max(complexity, 1), 10);
  }

  /**
   * Calculate automation potential score (1-10)
   */
  private calculateAutomationPotential(formData: AutomationOpportunityForm): number {
    let potential = 5; // Base potential
    
    // High volume = higher potential
    const dailyVolume = this.calculateDailyVolume(formData.volumes);
    if (dailyVolume > 100) potential += 3;
    else if (dailyVolume > 50) potential += 2;
    else if (dailyVolume > 20) potential += 1;
    
    // Repetitive tasks = higher potential
    if (formData.steps.length > 5) potential += 1;
    
    // Multiple systems = automation opportunity
    if (formData.systemsUsed.length > 2) potential += 1;
    
    // High error rate = good automation candidate
    if (formData.errorReworkPercentage && formData.errorReworkPercentage > 10) potential += 1;
    
    // Time per case affects potential
    const timeInMinutes = formData.peopleInvolved.timeUnit === 'hours' 
      ? formData.peopleInvolved.avgTimePerCase * 60 
      : formData.peopleInvolved.avgTimePerCase;
    
    if (timeInMinutes > 60) potential += 2;
    else if (timeInMinutes > 30) potential += 1;
    
    return Math.min(Math.max(potential, 1), 10);
  }

  /**
   * Calculate daily volume from form data
   */
  private calculateDailyVolume(volumes: any): number {
    switch (volumes.frequency) {
      case 'daily': return volumes.volume;
      case 'weekly': return volumes.volume / 7;
      case 'monthly': return volumes.volume / 30;
      default: return volumes.volume;
    }
  }

  /**
   * Generate fallback automation opportunities
   */
  private generateFallbackOpportunities(formData: AutomationOpportunityForm, potential: number): any[] {
    const opportunities = [];
    
    // Opportunity 1: RPA for Document Processing (High Priority)
    opportunities.push({
      processName: formData.processName,
      automationScore: potential >= 7 ? 'High' : 'Medium',
      scoringFactors: {
        repetitiveness: Math.min(formData.steps.length, 10),
        ruleBasedDecisions: 8,
        dataAvailability: formData.systemsUsed.length > 2 ? 8 : 6,
        technicalFeasibility: 8,
        businessImpact: potential
      },
      recommendedTechnologies: [{
        technology: "Robotic Process Automation (RPA)",
        description: "Automate repetitive document processing and data entry tasks",
        applicability: "Ideal for high-volume document verification and data entry",
        estimatedEffort: "2-4 weeks implementation",
        vendors: ["UiPath", "Automation Anywhere", "Blue Prism"]
      }],
      estimatedEffort: "Medium",
      priority: 1,
      potentialImpact: "Significant time savings and error reduction in document processing"
    });

    // Opportunity 2: Workflow Automation (High Priority)
    opportunities.push({
      processName: formData.processName,
      automationScore: potential >= 6 ? 'High' : 'Medium',
      scoringFactors: {
        repetitiveness: 8,
        ruleBasedDecisions: 9,
        dataAvailability: 7,
        technicalFeasibility: 8,
        businessImpact: potential - 1
      },
      recommendedTechnologies: [{
        technology: "Workflow Automation",
        description: "Streamline process flow and reduce manual handoffs between systems",
        applicability: "Perfect for coordinating multi-step processes and approvals",
        estimatedEffort: "1-3 weeks setup",
        vendors: ["Microsoft Power Automate", "Zapier", "Nintex"]
      }],
      estimatedEffort: "Low",
      priority: 2,
      potentialImpact: "Elimination of manual handoffs and improved process visibility"
    });

    // Opportunity 3: AI/ML for Decision Support (Medium Priority)
    opportunities.push({
      processName: formData.processName,
      automationScore: 'Medium',
      scoringFactors: {
        repetitiveness: 7,
        ruleBasedDecisions: 7,
        dataAvailability: 6,
        technicalFeasibility: 7,
        businessImpact: potential - 2
      },
      recommendedTechnologies: [{
        technology: "AI Decision Support",
        description: "Intelligent decision making and pattern recognition for complex cases",
        applicability: "Enhance decision-making processes and exception handling",
        estimatedEffort: "4-8 weeks development",
        vendors: ["Microsoft Cognitive Services", "AWS AI Services", "Google AI Platform"]
      }],
      estimatedEffort: "High",
      priority: 3,
      potentialImpact: "Improved decision accuracy and reduced escalation rates"
    });

    // Opportunity 4: Integration Platform (Medium Priority)
    opportunities.push({
      processName: formData.processName,
      automationScore: 'Medium',
      scoringFactors: {
        repetitiveness: 6,
        ruleBasedDecisions: 8,
        dataAvailability: 8,
        technicalFeasibility: 7,
        businessImpact: potential - 1
      },
      recommendedTechnologies: [{
        technology: "Integration Platform",
        description: "API integration between ERP, customs, and carrier systems",
        applicability: "High for real-time data synchronization across multiple systems",
        estimatedEffort: "3-5 months implementation",
        vendors: ["MuleSoft", "Dell Boomi", "Workato"]
      }],
      estimatedEffort: "Medium",
      priority: 4,
      potentialImpact: "Real-time data synchronization and elimination of duplicate data entry"
    });

    // Opportunity 5: Analytics Dashboard (Low Priority)
    opportunities.push({
      processName: formData.processName,
      automationScore: 'Low',
      scoringFactors: {
        repetitiveness: 5,
        ruleBasedDecisions: 6,
        dataAvailability: 7,
        technicalFeasibility: 8,
        businessImpact: potential - 2
      },
      recommendedTechnologies: [{
        technology: "Analytics Dashboard",
        description: "Real-time tracking and analytics for process visibility",
        applicability: "Medium for customer experience improvement and proactive monitoring",
        estimatedEffort: "2-3 weeks development",
        vendors: ["Tableau", "Power BI", "Looker"]
      }],
      estimatedEffort: "Low",
      priority: 5,
      potentialImpact: "Enhanced customer satisfaction and proactive issue resolution"
    });

    return opportunities;
  }

  /**
   * Get recommended technologies based on process characteristics
   */
  private getRecommendedTechnologies(formData: AutomationOpportunityForm): any[] {
    const technologies = [];
    
    // RPA for repetitive tasks
    if (formData.steps.length > 5) {
      technologies.push({
        technology: "Robotic Process Automation (RPA)",
        description: "Automate repetitive, rule-based tasks across multiple systems",
        applicability: "Ideal for your multi-step process with defined workflows",
        estimatedEffort: "2-4 weeks implementation",
        vendors: ["UiPath", "Automation Anywhere", "Blue Prism"]
      });
    }

    // Workflow automation for process orchestration
    technologies.push({
      technology: "Workflow Automation",
      description: "Streamline process flow and reduce manual handoffs",
      applicability: "Perfect for coordinating your process steps",
      estimatedEffort: "1-3 weeks setup",
      vendors: ["Microsoft Power Automate", "Zapier", "Nintex"]
    });

    // AI/ML for decision making
    if (formData.painPoints.some(p => p.toLowerCase().includes('decision') || p.toLowerCase().includes('analysis'))) {
      technologies.push({
        technology: "AI Decision Support",
        description: "Intelligent decision making and pattern recognition",
        applicability: "Enhance decision-making processes",
        estimatedEffort: "4-8 weeks development",
        vendors: ["Microsoft Cognitive Services", "AWS AI Services", "Google AI Platform"]
      });
    }

    return technologies;
  }

  /**
   * Generate fallback ROI analysis
   */
  private generateFallbackROI(formData: AutomationOpportunityForm, potential: number): any {
    const dailyVolume = this.calculateDailyVolume(formData.volumes);
    const timeInMinutes = formData.peopleInvolved.timeUnit === 'hours' 
      ? formData.peopleInvolved.avgTimePerCase * 60 
      : formData.peopleInvolved.avgTimePerCase;
    
    const hourlyRate = 50; // Assumed hourly rate
    const automationSavings = potential >= 7 ? 0.7 : potential >= 4 ? 0.5 : 0.3;
    
    const annualHours = (dailyVolume * timeInMinutes * 365) / 60;
    const currentAnnualCost = annualHours * hourlyRate;
    const potentialSavings = currentAnnualCost * automationSavings;
    
    return {
      scenarios: {
        conservative: {
          name: "Conservative",
          timeSavings: {
            hoursPerWeek: (dailyVolume * timeInMinutes * 7 * 0.3) / 60,
            hoursPerMonth: (dailyVolume * timeInMinutes * 30 * 0.3) / 60,
            hoursPerYear: annualHours * 0.3,
            costSavingsPerYear: potentialSavings * 0.3
          },
          costReduction: potentialSavings * 0.3,
          qualityImprovement: {
            errorReductionPercentage: 20,
            qualityImprovementScore: 6,
            customerSatisfactionImpact: "Moderate improvement in response times",
            employeeSatisfactionImpact: "Reduced repetitive work burden"
          },
          implementationCost: Math.min(formData.budgetRange.max * 0.6, 50000),
          paybackPeriod: 18,
          netROI: 150,
          assumptions: [
            "30% time savings from automation",
            "Conservative adoption rate",
            "Minimal process changes required"
          ]
        },
        expected: {
          name: "Expected",
          timeSavings: {
            hoursPerWeek: (dailyVolume * timeInMinutes * 7 * 0.5) / 60,
            hoursPerMonth: (dailyVolume * timeInMinutes * 30 * 0.5) / 60,
            hoursPerYear: annualHours * 0.5,
            costSavingsPerYear: potentialSavings * 0.5
          },
          costReduction: potentialSavings * 0.5,
          qualityImprovement: {
            errorReductionPercentage: 40,
            qualityImprovementScore: 7,
            customerSatisfactionImpact: "Significant improvement in accuracy and speed",
            employeeSatisfactionImpact: "Staff can focus on higher-value activities"
          },
          implementationCost: Math.min(formData.budgetRange.max * 0.8, 75000),
          paybackPeriod: 12,
          netROI: 250,
          assumptions: [
            "50% time savings from automation",
            "Standard adoption and change management",
            "Moderate process optimization"
          ]
        },
        aggressive: {
          name: "Aggressive",
          timeSavings: {
            hoursPerWeek: (dailyVolume * timeInMinutes * 7 * 0.7) / 60,
            hoursPerMonth: (dailyVolume * timeInMinutes * 30 * 0.7) / 60,
            hoursPerYear: annualHours * 0.7,
            costSavingsPerYear: potentialSavings * 0.7
          },
          costReduction: potentialSavings * 0.7,
          qualityImprovement: {
            errorReductionPercentage: 60,
            qualityImprovementScore: 9,
            customerSatisfactionImpact: "Dramatic improvement in service quality",
            employeeSatisfactionImpact: "Significant reduction in manual work"
          },
          implementationCost: formData.budgetRange.max,
          paybackPeriod: 8,
          netROI: 400,
          assumptions: [
            "70% time savings from comprehensive automation",
            "Excellent change management and adoption",
            "Significant process reengineering"
          ]
        }
      },
      totalROIProjection: potential >= 7 ? 400 : potential >= 4 ? 250 : 150,
      recommendedScenario: potential >= 7 ? "Aggressive" : potential >= 4 ? "Expected" : "Conservative"
    };
  }

  /**
   * Generate fallback implementation roadmap
   */
  private generateFallbackRoadmap(formData: AutomationOpportunityForm, potential: number): any {
    return {
      phases: [
        {
          phase: "quick-wins",
          timeframe: "0-3 months",
          opportunities: [{
            processName: `${formData.processName} - Quick Wins`,
            automationScore: "High",
            scoringFactors: {
              repetitiveness: 8,
              ruleBasedDecisions: 7,
              dataAvailability: 6,
              technicalFeasibility: 9,
              businessImpact: 7
            },
            recommendedTechnologies: [{
              technology: "Process Standardization",
              description: "Standardize and document current process",
              applicability: "Foundation for automation",
              estimatedEffort: "2-4 weeks",
              vendors: []
            }],
            estimatedEffort: "2-4 weeks",
            priority: 9,
            potentialImpact: "Immediate process clarity and efficiency gains"
          }],
          dependencies: ["Process documentation", "Stakeholder alignment"],
          resources: ["Process analyst", "Business stakeholders"],
          milestones: ["Process mapped", "Quick wins identified", "Initial improvements implemented"]
        }
      ],
      riskAssessment: {
        technicalRisk: "Low",
        operationalRisk: "Medium",
        changeManagementRisk: "Medium",
        overallRisk: "Medium",
        mitigationStrategies: [
          "Start with pilot implementation",
          "Ensure strong change management",
          "Maintain fallback procedures"
        ]
      },
      changeManagement: {
        trainingRequirements: ["Process automation basics", "New system training"],
        communicationStrategy: ["Regular updates", "Success story sharing"],
        stakeholderEngagement: ["Executive sponsorship", "User involvement"],
        successFactors: ["Clear communication", "Gradual rollout", "Continuous support"]
      },
      successMetrics: {
        kpis: ["Time savings", "Error reduction", "Cost savings", "User satisfaction"],
        measurementMethods: ["Time tracking", "Error logs", "Cost analysis", "Surveys"],
        targetValues: {
          "Time savings": "30-50%",
          "Error reduction": "40-60%",
          "Cost savings": "$50K-100K annually"
        },
        reviewFrequency: "Monthly for first 6 months, then quarterly"
      },
      vendorRecommendations: this.getRecommendedTechnologies(formData)
    };
  }

  /**
   * Generate fallback executive summary
   */
  private generateFallbackExecutiveSummary(formData: AutomationOpportunityForm, potential: number): any {
    const dailyVolume = this.calculateDailyVolume(formData.volumes);
    
    return {
      totalOpportunities: 5,
      highPriorityCount: potential >= 7 ? 2 : 1,
      estimatedAnnualSavings: potential >= 7 ? 150000 : potential >= 4 ? 100000 : 75000,
      recommendedStartingPoint: "Begin with RPA automation for document processing",
      keyRecommendations: [
        "Start with RPA for high-volume repetitive document processing",
        "Implement workflow automation to eliminate manual handoffs",
        "Deploy AI decision support for complex case handling",
        "Integrate systems for real-time data synchronization",
        "Add analytics dashboard for process visibility"
      ],
      nextSteps: [
        "Schedule stakeholder alignment meeting",
        "Document current process in detail",
        "Identify pilot automation candidates",
        "Develop implementation timeline",
        "Select RPA vendor and solution"
      ]
    };
  }

  private getEstimatedEffort(potential: number): string {
    if (potential >= 7) return "4-8 weeks for comprehensive automation";
    if (potential >= 4) return "2-6 weeks for moderate automation";
    return "1-4 weeks for basic improvements";
  }

  private getPotentialImpact(formData: AutomationOpportunityForm, potential: number): string {
    const volume = this.calculateDailyVolume(formData.volumes);
    if (potential >= 7 && volume > 50) {
      return "High impact: Significant time savings, cost reduction, and quality improvement";
    } else if (potential >= 4) {
      return "Medium impact: Moderate efficiency gains and error reduction";
    }
    return "Low-medium impact: Process improvements and standardization benefits";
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
Please provide a comprehensive analysis in the following JSON format. Ensure all fields are populated with realistic, actionable insights. **CRITICAL: Provide exactly 5 automation opportunities with varying complexity and impact levels.**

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
          "technology": "RPA|ML|NLP|Computer Vision|Workflow Automation|Integration Platform|Analytics Dashboard",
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
    // **IMPORTANT: Provide exactly 5 opportunities total:**
    // 1. RPA for document processing (High Priority)
    // 2. Workflow automation (High Priority) 
    // 3. AI/ML for decision support (Medium Priority)
    // 4. Integration platform (Medium Priority)
    // 5. Analytics dashboard (Low Priority)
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
1. **Provide exactly 5 automation opportunities** with varying complexity (High, Medium, Low priority)
2. Base automation scores on repetitiveness, rule-based decisions, data availability, technical feasibility, and business impact
3. Recommend specific technologies (RPA, ML, NLP, Computer Vision, Workflow Automation, Integration Platform, Analytics) based on process characteristics
4. **Ensure opportunities are practical and validated** - consider implementation feasibility, resource requirements, and realistic ROI
5. Provide realistic ROI calculations with clear assumptions based on the provided volume and time data
6. Create a phased implementation approach prioritizing quick wins
7. Include comprehensive risk assessment and mitigation strategies
8. Suggest specific vendor tools and platforms where applicable
9. Ensure all numeric values are realistic and based on industry standards
10. Make recommendations actionable and specific to the provided process information
11. **Validate each opportunity** for practicality, cost-effectiveness, and business value

**OPPORTUNITY VALIDATION CRITERIA:**
- Is this opportunity realistically implementable given the constraints?
- Do the benefits justify the costs and effort?
- Are the technical requirements achievable?
- Will this provide meaningful business value?
- Are the required resources available?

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
