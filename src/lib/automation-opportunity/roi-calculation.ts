import {
  AutomationOpportunityForm,
  AutomationOpportunity,
  ROIAnalysis,
  ROIScenario,
  TimeSavings,
  QualityMetrics,
  ProcessVolumes,
  PeopleInvolved,
} from '../../types/automation-opportunity';

/**
 * ROI Calculation Service for Automation Opportunity Analysis
 * 
 * This service provides comprehensive ROI calculations including:
 * - Time savings calculations across multiple scenarios
 * - Cost reduction estimates based on process complexity
 * - Quality improvement and error reduction metrics
 * - Implementation cost estimation
 * - Payback period and net ROI calculations
 */
export class ROICalculationService {
  // Industry-specific hourly rates (in USD)
  private static readonly HOURLY_RATES = {
    TELECOM: 45,
    BFSI: 55,
    MANUFACTURING: 40,
    EDUCATION: 35,
    GOVERNMENT: 42,
    HEALTHCARE: 48,
    LOGISTICS: 38,
    TECHNOLOGY: 65,
    OTHER: 45,
  };

  // Implementation cost multipliers based on process complexity
  private static readonly COMPLEXITY_MULTIPLIERS = {
    LOW: 1.0,
    MEDIUM: 1.5,
    HIGH: 2.2,
  };

  // Scenario adjustment factors
  private static readonly SCENARIO_FACTORS = {
    CONSERVATIVE: {
      timeSavingsMultiplier: 0.6,
      qualityImprovementMultiplier: 0.5,
      implementationCostMultiplier: 1.3,
    },
    EXPECTED: {
      timeSavingsMultiplier: 0.8,
      qualityImprovementMultiplier: 0.75,
      implementationCostMultiplier: 1.0,
    },
    AGGRESSIVE: {
      timeSavingsMultiplier: 1.0,
      qualityImprovementMultiplier: 1.0,
      implementationCostMultiplier: 0.8,
    },
  };

  /**
   * Calculate comprehensive ROI analysis for automation opportunities
   */
  public static calculateROI(
    formData: AutomationOpportunityForm,
    opportunities: AutomationOpportunity[]
  ): ROIAnalysis {
    const baseCalculations = this.calculateBaseMetrics(formData, opportunities);
    
    const scenarios = {
      conservative: this.generateScenario('Conservative', baseCalculations, formData),
      expected: this.generateScenario('Expected', baseCalculations, formData),
      aggressive: this.generateScenario('Aggressive', baseCalculations, formData),
    };

    const totalROIProjection = this.calculateTotalROIProjection(scenarios);
    const recommendedScenario = this.determineRecommendedScenario(scenarios);

    return {
      scenarios,
      totalROIProjection,
      recommendedScenario,
    };
  }

  /**
   * Calculate detailed financial metrics for a specific scenario
   * Includes advanced metrics like NPV, IRR estimation, and break-even analysis
   */
  public static calculateDetailedFinancialMetrics(
    implementationCost: number,
    annualCostReduction: number,
    qualityImprovements: any,
    timeframe: number = 5 // Default 5-year analysis
  ) {
    // Basic metrics
    const paybackPeriod = this.calculatePaybackPeriod(implementationCost, annualCostReduction);
    const netROI = this.calculateNetROI(implementationCost, annualCostReduction);
    
    // Advanced financial metrics
    const npv = this.calculateNetPresentValue(implementationCost, annualCostReduction, timeframe);
    const irrEstimate = this.estimateInternalRateOfReturn(implementationCost, annualCostReduction);
    const breakEvenPoint = this.calculateBreakEvenPoint(implementationCost, annualCostReduction);
    
    // Quality-based financial impact
    const qualityFinancialImpact = this.calculateQualityFinancialImpact(qualityImprovements, annualCostReduction);
    
    return {
      paybackPeriod,
      netROI,
      npv,
      irrEstimate,
      breakEvenPoint,
      qualityFinancialImpact,
      totalFinancialBenefit: annualCostReduction * timeframe - implementationCost,
    };
  }

  /**
   * Calculate Net Present Value (NPV) for the automation investment
   */
  private static calculateNetPresentValue(
    implementationCost: number,
    annualCostReduction: number,
    timeframe: number,
    discountRate: number = 0.08 // 8% discount rate
  ): number {
    let npv = -implementationCost; // Initial investment (negative cash flow)
    
    for (let year = 1; year <= timeframe; year++) {
      const presentValue = annualCostReduction / Math.pow(1 + discountRate, year);
      npv += presentValue;
    }
    
    return Math.round(npv);
  }

  /**
   * Estimate Internal Rate of Return (IRR) using approximation method
   */
  private static estimateInternalRateOfReturn(
    implementationCost: number,
    annualCostReduction: number
  ): number {
    if (implementationCost <= 0 || annualCostReduction <= 0) return 0;
    
    // Simple IRR approximation for uniform cash flows
    // IRR ≈ (Annual Cash Flow / Initial Investment) - 1
    const simpleIRR = (annualCostReduction / implementationCost) - 1;
    
    // Adjust for more realistic IRR considering diminishing returns
    const adjustedIRR = simpleIRR * 0.8; // Conservative adjustment
    
    return Math.round(adjustedIRR * 100 * 10) / 10; // Return as percentage with 1 decimal
  }

  /**
   * Calculate break-even point in months
   */
  private static calculateBreakEvenPoint(
    implementationCost: number,
    annualCostReduction: number
  ): number {
    if (annualCostReduction <= 0) return 999; // No break-even if no savings
    
    const monthlyReduction = annualCostReduction / 12;
    const breakEvenMonths = implementationCost / monthlyReduction;
    
    return Math.round(breakEvenMonths * 10) / 10;
  }

  /**
   * Calculate financial impact of quality improvements
   */
  private static calculateQualityFinancialImpact(
    qualityImprovements: any,
    annualCostReduction: number
  ) {
    const errorReductionValue = (qualityImprovements.baseErrorReduction / 100) * annualCostReduction * 0.3;
    const customerSatisfactionValue = qualityImprovements.baseQualityScore * 1000; // $1000 per quality point
    const employeeSatisfactionValue = qualityImprovements.baseQualityScore * 500; // $500 per quality point
    
    return {
      errorReductionValue: Math.round(errorReductionValue),
      customerSatisfactionValue: Math.round(customerSatisfactionValue),
      employeeSatisfactionValue: Math.round(employeeSatisfactionValue),
      totalQualityValue: Math.round(errorReductionValue + customerSatisfactionValue + employeeSatisfactionValue),
    };
  }

  /**
   * Enhanced implementation cost estimation based on process complexity
   */
  public static calculateEnhancedImplementationCost(
    formData: AutomationOpportunityForm,
    opportunities: AutomationOpportunity[]
  ) {
    const complexity = this.assessProcessComplexity(formData);
    const baseCost = this.estimateImplementationCost(formData, complexity, opportunities);
    
    // Detailed cost breakdown
    const costBreakdown = {
      softwareLicensing: Math.round(baseCost * 0.3),
      developmentServices: Math.round(baseCost * 0.4),
      trainingAndChangeManagement: Math.round(baseCost * 0.15),
      infrastructureAndIntegration: Math.round(baseCost * 0.1),
      contingencyAndRisk: Math.round(baseCost * 0.05),
    };
    
    const totalCost = Object.values(costBreakdown).reduce((sum, cost) => sum + cost, 0);
    
    // Risk-adjusted costs based on complexity
    const riskMultipliers = {
      LOW: 1.0,
      MEDIUM: 1.2,
      HIGH: 1.5,
    };
    
    const riskAdjustedCost = Math.round(totalCost * riskMultipliers[complexity]);
    
    return {
      baseCost,
      costBreakdown,
      complexity,
      riskAdjustedCost,
      riskMultiplier: riskMultipliers[complexity],
    };
  }

  /**
   * Calculate base metrics from process data
   */
  private static calculateBaseMetrics(
    formData: AutomationOpportunityForm,
    opportunities: AutomationOpportunity[]
  ) {
    const hourlyRate = this.HOURLY_RATES[formData.industry] || this.HOURLY_RATES.OTHER;
    const processComplexity = this.assessProcessComplexity(formData);
    
    // Calculate current time spent
    const currentTimeSpent = this.calculateCurrentTimeSpent(formData);
    
    // Estimate automation potential based on opportunities
    const automationPotential = this.calculateAutomationPotential(opportunities);
    
    // Calculate potential time savings
    const potentialTimeSavings = this.calculatePotentialTimeSavings(
      currentTimeSpent,
      automationPotential
    );

    // Calculate quality improvements
    const qualityImprovements = this.calculateQualityImprovements(formData);

    // Estimate implementation costs
    const baseImplementationCost = this.estimateImplementationCost(
      formData,
      processComplexity,
      opportunities
    );

    return {
      hourlyRate,
      processComplexity,
      currentTimeSpent,
      automationPotential,
      potentialTimeSavings,
      qualityImprovements,
      baseImplementationCost,
    };
  }

  /**
   * Generate ROI scenario with specific assumptions
   */
  private static generateScenario(
    scenarioName: 'Conservative' | 'Expected' | 'Aggressive',
    baseCalculations: any,
    formData: AutomationOpportunityForm
  ): ROIScenario {
    const factors = this.SCENARIO_FACTORS[scenarioName.toUpperCase() as keyof typeof this.SCENARIO_FACTORS];
    
    // Apply scenario-specific adjustments
    const adjustedTimeSavings = this.applyTimeSavingsAdjustments(
      baseCalculations.potentialTimeSavings,
      factors.timeSavingsMultiplier,
      baseCalculations.hourlyRate
    );

    const adjustedQualityImprovement = this.applyQualityAdjustments(
      baseCalculations.qualityImprovements,
      factors.qualityImprovementMultiplier
    );

    const implementationCost = Math.round(
      baseCalculations.baseImplementationCost * factors.implementationCostMultiplier
    );

    const costReduction = adjustedTimeSavings.costSavingsPerYear;
    const paybackPeriod = this.calculatePaybackPeriod(implementationCost, costReduction);
    const netROI = this.calculateNetROI(implementationCost, costReduction);

    const assumptions = this.generateAssumptions(scenarioName, formData, factors);

    return {
      name: scenarioName,
      timeSavings: adjustedTimeSavings,
      costReduction,
      qualityImprovement: adjustedQualityImprovement,
      implementationCost,
      paybackPeriod,
      netROI,
      assumptions,
    };
  }

  /**
   * Calculate current time spent on process
   */
  private static calculateCurrentTimeSpent(formData: AutomationOpportunityForm) {
    const { volumes, peopleInvolved } = formData;
    
    // Convert frequency to annual volume
    let annualVolume = volumes.volume;
    switch (volumes.frequency) {
      case 'daily':
        annualVolume *= 250; // Working days per year
        break;
      case 'weekly':
        annualVolume *= 52;
        break;
      case 'monthly':
        annualVolume *= 12;
        break;
    }

    // Convert time per case to hours
    let timePerCaseHours = peopleInvolved.avgTimePerCase;
    if (peopleInvolved.timeUnit === 'minutes') {
      timePerCaseHours /= 60;
    }

    // Calculate total people involved
    const totalPeople = (peopleInvolved.l1Agents || 0) + (peopleInvolved.l2Agents || 0);
    const effectivePeople = Math.max(totalPeople, 1); // At least 1 person

    // Calculate total hours per year
    const totalHoursPerYear = annualVolume * timePerCaseHours * effectivePeople;

    return {
      annualVolume,
      timePerCaseHours,
      effectivePeople,
      totalHoursPerYear,
    };
  }

  /**
   * Calculate automation potential based on opportunities
   */
  private static calculateAutomationPotential(opportunities: AutomationOpportunity[]): number {
    if (opportunities.length === 0) return 0.3; // Default 30% if no opportunities

    const totalScore = opportunities.reduce((sum, opp) => {
      const scoreValue = opp.automationScore === 'High' ? 0.8 : 
                        opp.automationScore === 'Medium' ? 0.5 : 0.2;
      return sum + scoreValue;
    }, 0);

    return Math.min(totalScore / opportunities.length, 0.9); // Cap at 90%
  }

  /**
   * Calculate potential time savings
   */
  private static calculatePotentialTimeSavings(
    currentTimeSpent: any,
    automationPotential: number
  ) {
    const hoursPerYear = currentTimeSpent.totalHoursPerYear * automationPotential;
    const hoursPerMonth = hoursPerYear / 12;
    const hoursPerWeek = hoursPerYear / 52;

    return {
      hoursPerWeek,
      hoursPerMonth,
      hoursPerYear,
    };
  }

  /**
   * Apply time savings adjustments for scenarios
   */
  private static applyTimeSavingsAdjustments(
    potentialTimeSavings: any,
    multiplier: number,
    hourlyRate: number
  ): TimeSavings {
    const hoursPerYear = potentialTimeSavings.hoursPerYear * multiplier;
    const hoursPerMonth = hoursPerYear / 12;
    const hoursPerWeek = hoursPerYear / 52;
    const costSavingsPerYear = hoursPerYear * hourlyRate;

    return {
      hoursPerWeek: Math.round(hoursPerWeek * 10) / 10,
      hoursPerMonth: Math.round(hoursPerMonth * 10) / 10,
      hoursPerYear: Math.round(hoursPerYear * 10) / 10,
      costSavingsPerYear: Math.round(costSavingsPerYear),
    };
  }

  /**
   * Calculate quality improvements with enhanced metrics
   */
  private static calculateQualityImprovements(formData: AutomationOpportunityForm) {
    const errorRate = formData.errorReworkPercentage || 5; // Default 5% if not provided
    const baseErrorReduction = Math.min(errorRate * 0.8, 80); // Up to 80% reduction
    
    // Enhanced quality metrics
    const processStandardization = this.calculateProcessStandardizationImpact(formData);
    const complianceImprovement = this.calculateComplianceImpact(formData);
    const auditabilityScore = this.calculateAuditabilityScore(formData);
    
    return {
      baseErrorReduction,
      baseQualityScore: 7.5, // Base quality improvement score
      processStandardization,
      complianceImprovement,
      auditabilityScore,
      overallQualityIndex: this.calculateOverallQualityIndex(baseErrorReduction, processStandardization, complianceImprovement, auditabilityScore),
    };
  }

  /**
   * Calculate process standardization impact
   */
  private static calculateProcessStandardizationImpact(formData: AutomationOpportunityForm): number {
    let standardizationScore = 5; // Base score
    
    // More steps indicate more standardization opportunity
    if (formData.steps.length > 10) standardizationScore += 2;
    else if (formData.steps.length > 7) standardizationScore += 1;
    
    // Multiple systems indicate integration opportunity
    if (formData.systemsUsed.length > 3) standardizationScore += 1;
    
    // Pain points related to inconsistency
    const inconsistencyPainPoints = formData.painPoints.filter(point => 
      point.toLowerCase().includes('inconsistent') || 
      point.toLowerCase().includes('variable') ||
      point.toLowerCase().includes('different')
    );
    standardizationScore += inconsistencyPainPoints.length * 0.5;
    
    return Math.min(standardizationScore, 10); // Cap at 10
  }

  /**
   * Calculate compliance improvement impact
   */
  private static calculateComplianceImpact(formData: AutomationOpportunityForm): number {
    let complianceScore = 6; // Base score
    
    // Industry-specific compliance requirements
    const highComplianceIndustries = ['BFSI', 'HEALTHCARE', 'GOVERNMENT'];
    if (highComplianceIndustries.includes(formData.industry)) {
      complianceScore += 2;
    }
    
    // Error rate impacts compliance
    const errorRate = formData.errorReworkPercentage || 5;
    if (errorRate > 10) complianceScore += 1;
    if (errorRate > 20) complianceScore += 1;
    
    return Math.min(complianceScore, 10); // Cap at 10
  }

  /**
   * Calculate auditability score improvement
   */
  private static calculateAuditabilityScore(formData: AutomationOpportunityForm): number {
    let auditabilityScore = 7; // Base score
    
    // More systems mean more audit trails
    auditabilityScore += Math.min(formData.systemsUsed.length * 0.3, 2);
    
    // Manual processes have poor auditability
    const manualIndicators = formData.painPoints.filter(point =>
      point.toLowerCase().includes('manual') ||
      point.toLowerCase().includes('paper') ||
      point.toLowerCase().includes('spreadsheet')
    );
    auditabilityScore += manualIndicators.length * 0.5;
    
    return Math.min(auditabilityScore, 10); // Cap at 10
  }

  /**
   * Calculate overall quality index
   */
  private static calculateOverallQualityIndex(
    errorReduction: number,
    standardization: number,
    compliance: number,
    auditability: number
  ): number {
    // Weighted average of quality components
    const weights = {
      errorReduction: 0.4,
      standardization: 0.25,
      compliance: 0.2,
      auditability: 0.15,
    };
    
    const weightedScore = 
      (errorReduction / 10) * weights.errorReduction +
      (standardization / 10) * weights.standardization +
      (compliance / 10) * weights.compliance +
      (auditability / 10) * weights.auditability;
    
    return Math.round(weightedScore * 100) / 10; // Scale to 0-10 with 1 decimal
  }

  /**
   * Apply quality adjustments for scenarios
   */
  private static applyQualityAdjustments(
    qualityImprovements: any,
    multiplier: number
  ): QualityMetrics {
    const errorReductionPercentage = Math.round(
      qualityImprovements.baseErrorReduction * multiplier
    );
    
    const qualityImprovementScore = Math.round(
      qualityImprovements.baseQualityScore * multiplier * 10
    ) / 10;

    // Generate impact descriptions based on score
    const customerSatisfactionImpact = this.generateSatisfactionImpact(
      qualityImprovementScore,
      'customer'
    );
    
    const employeeSatisfactionImpact = this.generateSatisfactionImpact(
      qualityImprovementScore,
      'employee'
    );

    return {
      errorReductionPercentage,
      qualityImprovementScore,
      customerSatisfactionImpact,
      employeeSatisfactionImpact,
    };
  }

  /**
   * Generate satisfaction impact descriptions
   */
  private static generateSatisfactionImpact(
    score: number,
    type: 'customer' | 'employee'
  ): string {
    if (score >= 8) {
      return type === 'customer' 
        ? 'Significant improvement in customer satisfaction due to faster response times and reduced errors'
        : 'High employee satisfaction from reduced manual work and focus on strategic tasks';
    } else if (score >= 6) {
      return type === 'customer'
        ? 'Moderate improvement in customer satisfaction through better service consistency'
        : 'Improved employee satisfaction with less repetitive work and clearer processes';
    } else {
      return type === 'customer'
        ? 'Slight improvement in customer satisfaction through reduced processing time'
        : 'Some employee satisfaction improvement through process standardization';
    }
  }

  /**
   * Assess process complexity
   */
  private static assessProcessComplexity(formData: AutomationOpportunityForm): 'LOW' | 'MEDIUM' | 'HIGH' {
    let complexityScore = 0;

    // Factor in number of steps
    if (formData.steps.length > 12) complexityScore += 2;
    else if (formData.steps.length > 8) complexityScore += 1;

    // Factor in number of systems
    if (formData.systemsUsed.length > 5) complexityScore += 2;
    else if (formData.systemsUsed.length > 3) complexityScore += 1;

    // Factor in constraints
    if (formData.constraints.length > 3) complexityScore += 1;

    // Factor in pain points (more pain points = higher complexity)
    if (formData.painPoints.length > 5) complexityScore += 1;

    if (complexityScore >= 5) return 'HIGH';
    if (complexityScore >= 3) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Enhanced implementation cost estimation based on process complexity
   * Provides detailed breakdown of costs by category
   */
  private static estimateImplementationCost(
    formData: AutomationOpportunityForm,
    complexity: 'LOW' | 'MEDIUM' | 'HIGH',
    opportunities: AutomationOpportunity[]
  ): number {
    // Base cost calculation with enhanced factors
    const baseCost = 25000; // Base implementation cost
    
    // Complexity multiplier
    const complexityMultiplier = this.COMPLEXITY_MULTIPLIERS[complexity];
    
    // Technology complexity factor
    const techComplexityFactor = this.calculateTechnologyComplexity(opportunities);
    
    // Process volume factor (higher volume = higher cost but better ROI)
    const volumeFactor = this.calculateVolumeFactor(formData.volumes);
    
    // Integration complexity factor
    const integrationFactor = this.calculateIntegrationComplexity(formData.systemsUsed);
    
    // Change management complexity
    const changeManagementFactor = this.calculateChangeManagementComplexity(formData);
    
    // Budget consideration (if they have higher budget, assume more comprehensive solution)
    const budgetFactor = Math.min(formData.budgetRange.max / 100000, 2.0); // Cap at 2x
    
    const estimatedCost = baseCost * 
      complexityMultiplier * 
      techComplexityFactor * 
      volumeFactor * 
      integrationFactor * 
      changeManagementFactor * 
      budgetFactor;
    
    return Math.round(estimatedCost);
  }

  /**
   * Calculate volume factor for cost estimation
   */
  private static calculateVolumeFactor(volumes: ProcessVolumes): number {
    let annualVolume = volumes.volume;
    
    // Convert to annual volume
    switch (volumes.frequency) {
      case 'daily':
        annualVolume *= 250; // Working days per year
        break;
      case 'weekly':
        annualVolume *= 52;
        break;
      case 'monthly':
        annualVolume *= 12;
        break;
    }
    
    // Higher volume justifies more investment but also increases complexity
    if (annualVolume > 100000) return 1.5;
    if (annualVolume > 50000) return 1.3;
    if (annualVolume > 10000) return 1.1;
    return 1.0;
  }

  /**
   * Calculate integration complexity factor
   */
  private static calculateIntegrationComplexity(systemsUsed: string[]): number {
    const systemCount = systemsUsed.length;
    
    if (systemCount > 8) return 1.8; // Very complex integration
    if (systemCount > 5) return 1.5; // Complex integration
    if (systemCount > 3) return 1.2; // Moderate integration
    return 1.0; // Simple integration
  }

  /**
   * Calculate change management complexity factor
   */
  private static calculateChangeManagementComplexity(formData: AutomationOpportunityForm): number {
    let complexityFactor = 1.0;
    
    // More people involved = more change management needed
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    if (totalPeople > 50) complexityFactor += 0.3;
    else if (totalPeople > 20) complexityFactor += 0.2;
    else if (totalPeople > 10) complexityFactor += 0.1;
    
    // Pain points indicating resistance to change
    const changeResistancePainPoints = formData.painPoints.filter(point =>
      point.toLowerCase().includes('resistance') ||
      point.toLowerCase().includes('training') ||
      point.toLowerCase().includes('adoption')
    );
    complexityFactor += changeResistancePainPoints.length * 0.1;
    
    // Industry-specific change management complexity
    const highChangeIndustries = ['GOVERNMENT', 'HEALTHCARE', 'EDUCATION'];
    if (highChangeIndustries.includes(formData.industry)) {
      complexityFactor += 0.2;
    }
    
    return Math.min(complexityFactor, 2.0); // Cap at 2x
  }

  /**
   * Calculate technology complexity factor
   */
  private static calculateTechnologyComplexity(opportunities: AutomationOpportunity[]): number {
    if (opportunities.length === 0) return 1.2; // Default moderate complexity

    let complexitySum = 0;
    let techCount = 0;

    opportunities.forEach(opp => {
      opp.recommendedTechnologies.forEach(tech => {
        techCount++;
        // Assign complexity based on technology type
        const techName = tech.technology.toLowerCase();
        if (techName.includes('ai') || techName.includes('ml') || techName.includes('nlp')) {
          complexitySum += 1.8; // AI/ML technologies are more complex
        } else if (techName.includes('rpa') || techName.includes('workflow')) {
          complexitySum += 1.2; // RPA is moderately complex
        } else {
          complexitySum += 1.0; // Basic automation
        }
      });
    });

    return techCount > 0 ? complexitySum / techCount : 1.2;
  }

  /**
   * Calculate payback period in months
   */
  private static calculatePaybackPeriod(
    implementationCost: number,
    annualCostReduction: number
  ): number {
    if (annualCostReduction <= 0) return 999; // No payback if no savings
    
    const paybackYears = implementationCost / annualCostReduction;
    const paybackMonths = paybackYears * 12;
    
    return Math.round(paybackMonths * 10) / 10; // Round to 1 decimal place
  }

  /**
   * Calculate net ROI percentage
   */
  private static calculateNetROI(
    implementationCost: number,
    annualCostReduction: number
  ): number {
    if (implementationCost <= 0) return 0;
    
    // Calculate 3-year ROI
    const threeYearSavings = annualCostReduction * 3;
    const netBenefit = threeYearSavings - implementationCost;
    const roiPercentage = (netBenefit / implementationCost) * 100;
    
    return Math.round(roiPercentage * 10) / 10; // Round to 1 decimal place
  }

  /**
   * Generate scenario-specific assumptions
   */
  private static generateAssumptions(
    scenarioName: 'Conservative' | 'Expected' | 'Aggressive',
    formData: AutomationOpportunityForm,
    factors: any
  ): string[] {
    const baseAssumptions = [
      `Hourly rate based on ${formData.industry} industry standards`,
      `Implementation timeline of 6-12 months`,
      `Process volumes remain consistent with current levels`,
      `Staff will be retrained for higher-value activities`,
    ];

    const scenarioSpecificAssumptions = {
      Conservative: [
        `${Math.round(factors.timeSavingsMultiplier * 100)}% of theoretical time savings achieved`,
        `30% buffer added to implementation costs for contingencies`,
        `Gradual adoption with initial resistance to change`,
        `Quality improvements realized over 12-18 months`,
      ],
      Expected: [
        `${Math.round(factors.timeSavingsMultiplier * 100)}% of theoretical time savings achieved`,
        `Standard implementation costs with normal project risks`,
        `Moderate change management support required`,
        `Quality improvements realized over 6-12 months`,
      ],
      Aggressive: [
        `${Math.round(factors.timeSavingsMultiplier * 100)}% of theoretical time savings achieved`,
        `Optimized implementation with experienced team`,
        `Strong organizational support and change management`,
        `Quality improvements realized within 3-6 months`,
      ],
    };

    return [...baseAssumptions, ...scenarioSpecificAssumptions[scenarioName]];
  }

  /**
   * Calculate total ROI projection across all scenarios
   */
  private static calculateTotalROIProjection(scenarios: {
    conservative: ROIScenario;
    expected: ROIScenario;
    aggressive: ROIScenario;
  }): number {
    // Weighted average: Conservative 20%, Expected 60%, Aggressive 20%
    const weightedROI = 
      scenarios.conservative.netROI * 0.2 +
      scenarios.expected.netROI * 0.6 +
      scenarios.aggressive.netROI * 0.2;
    
    return Math.round(weightedROI * 10) / 10;
  }

  /**
   * Determine recommended scenario based on risk and return
   */
  private static determineRecommendedScenario(scenarios: {
    conservative: ROIScenario;
    expected: ROIScenario;
    aggressive: ROIScenario;
  }): 'Conservative' | 'Expected' | 'Aggressive' {
    // Recommend based on payback period and ROI
    const { conservative, expected, aggressive } = scenarios;
    
    // If conservative scenario has good ROI (>50%) and reasonable payback (<24 months)
    if (conservative.netROI > 50 && conservative.paybackPeriod < 24) {
      return 'Conservative';
    }
    
    // If aggressive scenario has exceptional ROI (>200%) and quick payback (<12 months)
    if (aggressive.netROI > 200 && aggressive.paybackPeriod < 12) {
      return 'Aggressive';
    }
    
    // Default to expected scenario
    return 'Expected';
  }
}