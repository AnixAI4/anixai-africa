import {
  AutomationOpportunity,
  ImplementationRoadmap,
  RoadmapPhase,
  RiskAssessment,
  ChangeManagementRecommendation,
  SuccessMetrics,
  TechnologyRecommendation,
  ImplementationPhase,
  RiskLevel,
  AutomationOpportunityForm,
  ROIAnalysis,
} from '../../types/automation-opportunity';

export class RoadmapGeneratorService {
  /**
   * Generates a comprehensive implementation roadmap based on automation opportunities
   */
  generateRoadmap(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm,
    roiAnalysis: ROIAnalysis
  ): ImplementationRoadmap {
    // Categorize opportunities into phases
    const phases = this.categorizeOpportunitiesIntoPhases(opportunities, formData);
    
    // Generate risk assessment
    const riskAssessment = this.generateRiskAssessment(opportunities, formData);
    
    // Generate change management recommendations
    const changeManagement = this.generateChangeManagementRecommendations(opportunities, formData);
    
    // Generate success metrics
    const successMetrics = this.generateSuccessMetrics(opportunities, formData);
    
    // Generate vendor recommendations
    const vendorRecommendations = this.generateVendorRecommendations(opportunities);

    return {
      phases,
      riskAssessment,
      changeManagement,
      successMetrics,
      vendorRecommendations,
    };
  }

  /**
   * Categorizes automation opportunities into three time phases based on complexity and impact
   */
  private categorizeOpportunitiesIntoPhases(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): RoadmapPhase[] {
    // Sort opportunities by priority and complexity
    const sortedOpportunities = [...opportunities].sort((a, b) => {
      // Primary sort by automation score (High > Medium > Low)
      const scoreWeight = { High: 3, Medium: 2, Low: 1 };
      const scoreDiff = scoreWeight[b.automationScore] - scoreWeight[a.automationScore];
      if (scoreDiff !== 0) return scoreDiff;
      
      // Secondary sort by priority
      return a.priority - b.priority;
    });

    const quickWins: AutomationOpportunity[] = [];
    const mediumTerm: AutomationOpportunity[] = [];
    const longTerm: AutomationOpportunity[] = [];

    sortedOpportunities.forEach((opportunity) => {
      const phase = this.determineImplementationPhase(opportunity, formData);
      
      switch (phase) {
        case 'quick-wins':
          quickWins.push(opportunity);
          break;
        case 'medium-term':
          mediumTerm.push(opportunity);
          break;
        case 'long-term':
          longTerm.push(opportunity);
          break;
      }
    });

    return [
      {
        phase: 'quick-wins',
        timeframe: '0-3 months',
        opportunities: quickWins,
        dependencies: this.generatePhaseDependencies('quick-wins', quickWins, formData),
        resources: this.generatePhaseResources('quick-wins', quickWins, formData),
        milestones: this.generatePhaseMilestones('quick-wins', quickWins),
      },
      {
        phase: 'medium-term',
        timeframe: '3-6 months',
        opportunities: mediumTerm,
        dependencies: this.generatePhaseDependencies('medium-term', mediumTerm, formData),
        resources: this.generatePhaseResources('medium-term', mediumTerm, formData),
        milestones: this.generatePhaseMilestones('medium-term', mediumTerm),
      },
      {
        phase: 'long-term',
        timeframe: '6-12 months',
        opportunities: longTerm,
        dependencies: this.generatePhaseDependencies('long-term', longTerm, formData),
        resources: this.generatePhaseResources('long-term', longTerm, formData),
        milestones: this.generatePhaseMilestones('long-term', longTerm),
      },
    ];
  }

  /**
   * Determines the implementation phase for a specific opportunity
   */
  private determineImplementationPhase(
    opportunity: AutomationOpportunity,
    formData: AutomationOpportunityForm
  ): ImplementationPhase {
    const { scoringFactors, automationScore, recommendedTechnologies } = opportunity;
    
    // Calculate complexity score based on various factors
    const complexityScore = this.calculateComplexityScore(opportunity, formData);
    
    // Quick wins: High automation score, low complexity, high feasibility
    if (
      automationScore === 'High' &&
      scoringFactors.technicalFeasibility >= 7 &&
      complexityScore <= 3 &&
      this.hasSimpleTechnologies(recommendedTechnologies)
    ) {
      return 'quick-wins';
    }
    
    // Long-term: Low feasibility, high complexity, or requires significant change
    if (
      scoringFactors.technicalFeasibility <= 4 ||
      complexityScore >= 7 ||
      this.requiresSignificantChange(opportunity, formData)
    ) {
      return 'long-term';
    }
    
    // Medium-term: Everything else
    return 'medium-term';
  }

  /**
   * Calculates complexity score based on process characteristics
   */
  private calculateComplexityScore(
    opportunity: AutomationOpportunity,
    formData: AutomationOpportunityForm
  ): number {
    let complexity = 0;
    
    // Process steps complexity
    if (formData.steps.length > 10) complexity += 2;
    else if (formData.steps.length > 7) complexity += 1;
    
    // Systems integration complexity
    if (formData.systemsUsed.length > 5) complexity += 2;
    else if (formData.systemsUsed.length > 3) complexity += 1;
    
    // People involvement complexity
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    if (totalPeople > 20) complexity += 2;
    else if (totalPeople > 10) complexity += 1;
    
    // Technology complexity
    const hasComplexTech = opportunity.recommendedTechnologies.some(tech => 
      tech.technology.toLowerCase().includes('machine learning') ||
      tech.technology.toLowerCase().includes('ai') ||
      tech.technology.toLowerCase().includes('computer vision')
    );
    if (hasComplexTech) complexity += 2;
    
    // Data availability impact
    if (opportunity.scoringFactors.dataAvailability <= 5) complexity += 1;
    
    return Math.min(complexity, 10); // Cap at 10
  }

  /**
   * Checks if the opportunity uses simple technologies
   */
  private hasSimpleTechnologies(technologies: TechnologyRecommendation[]): boolean {
    const simpleTechnologies = ['rpa', 'workflow automation', 'basic automation', 'scripting'];
    return technologies.some(tech => 
      simpleTechnologies.some(simple => 
        tech.technology.toLowerCase().includes(simple)
      )
    );
  }

  /**
   * Determines if the opportunity requires significant organizational change
   */
  private requiresSignificantChange(
    opportunity: AutomationOpportunity,
    formData: AutomationOpportunityForm
  ): boolean {
    // Check if it affects many people
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    if (totalPeople > 50) return true;
    
    // Check if it involves critical business processes
    const criticalKeywords = ['customer', 'revenue', 'compliance', 'security', 'financial'];
    const isCritical = criticalKeywords.some(keyword => 
      formData.processName.toLowerCase().includes(keyword) ||
      formData.endOutcome.toLowerCase().includes(keyword)
    );
    
    return isCritical && opportunity.scoringFactors.businessImpact >= 8;
  }

  /**
   * Generates dependencies for each phase
   */
  private generatePhaseDependencies(
    phase: ImplementationPhase,
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string[] {
    const dependencies: string[] = [];
    
    switch (phase) {
      case 'quick-wins':
        dependencies.push('Executive sponsorship and budget approval');
        dependencies.push('Basic automation platform setup');
        dependencies.push('Initial team training on automation tools');
        if (opportunities.length > 0) {
          dependencies.push('Process documentation and current state mapping');
        }
        break;
        
      case 'medium-term':
        dependencies.push('Completion of quick wins phase');
        dependencies.push('Advanced automation platform configuration');
        dependencies.push('Integration with existing systems');
        dependencies.push('Change management program initiation');
        if (this.hasDataIntegration(opportunities)) {
          dependencies.push('Data governance framework establishment');
        }
        break;
        
      case 'long-term':
        dependencies.push('Completion of medium-term initiatives');
        dependencies.push('Organizational change readiness');
        dependencies.push('Advanced technical infrastructure');
        dependencies.push('Comprehensive training program completion');
        if (this.hasAIComponents(opportunities)) {
          dependencies.push('AI/ML platform and data pipeline setup');
        }
        break;
    }
    
    return dependencies;
  }

  /**
   * Generates resource requirements for each phase
   */
  private generatePhaseResources(
    phase: ImplementationPhase,
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string[] {
    const resources: string[] = [];
    
    const baseResources = {
      'quick-wins': [
        '1-2 RPA developers',
        'Business analyst for process mapping',
        'Project manager',
        'Basic automation platform licenses',
      ],
      'medium-term': [
        '3-4 automation developers',
        'Solution architect',
        'Change management specialist',
        'Integration specialist',
        'Advanced platform licenses and integrations',
      ],
      'long-term': [
        '5-8 automation and AI specialists',
        'Enterprise architect',
        'Data scientist (if AI/ML involved)',
        'Organizational change manager',
        'Training and communication resources',
        'Enterprise-grade platform and infrastructure',
      ],
    };
    
    resources.push(...baseResources[phase]);
    
    // Add specific resources based on opportunities
    if (this.hasAIComponents(opportunities)) {
      resources.push('AI/ML development environment');
      resources.push('Data engineering support');
    }
    
    if (this.hasComplexIntegrations(opportunities, formData)) {
      resources.push('API development and integration team');
      resources.push('Security and compliance review');
    }
    
    return resources;
  }

  /**
   * Generates milestones for each phase
   */
  private generatePhaseMilestones(
    phase: ImplementationPhase,
    opportunities: AutomationOpportunity[]
  ): string[] {
    const milestones: string[] = [];
    
    switch (phase) {
      case 'quick-wins':
        milestones.push('Platform setup and configuration complete');
        milestones.push('First automation deployed to production');
        milestones.push('Initial ROI measurement and reporting');
        milestones.push('Team training completion');
        if (opportunities.length > 1) {
          milestones.push(`All ${opportunities.length} quick-win automations deployed`);
        }
        break;
        
      case 'medium-term':
        milestones.push('Advanced integrations completed');
        milestones.push('Change management program launched');
        milestones.push('Mid-term ROI targets achieved');
        milestones.push('Expanded team capabilities established');
        opportunities.forEach((opp, index) => {
          milestones.push(`${opp.processName} automation completed`);
        });
        break;
        
      case 'long-term':
        milestones.push('Enterprise-wide automation platform deployed');
        milestones.push('Organizational transformation milestones met');
        milestones.push('Full ROI realization achieved');
        milestones.push('Center of Excellence established');
        milestones.push('Continuous improvement processes implemented');
        break;
    }
    
    return milestones;
  }

  /**
   * Generates comprehensive risk assessment
   */
  private generateRiskAssessment(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): RiskAssessment {
    const technicalRisk = this.assessTechnicalRisk(opportunities, formData);
    const operationalRisk = this.assessOperationalRisk(opportunities, formData);
    const changeManagementRisk = this.assessChangeManagementRisk(opportunities, formData);
    
    // Calculate overall risk as the highest individual risk
    const riskLevels = { Low: 1, Medium: 2, High: 3 };
    const maxRisk = Math.max(
      riskLevels[technicalRisk],
      riskLevels[operationalRisk],
      riskLevels[changeManagementRisk]
    );
    const overallRisk = Object.keys(riskLevels)[maxRisk - 1] as RiskLevel;
    
    const mitigationStrategies = this.generateMitigationStrategies(
      technicalRisk,
      operationalRisk,
      changeManagementRisk,
      opportunities,
      formData
    );

    return {
      technicalRisk,
      operationalRisk,
      changeManagementRisk,
      overallRisk,
      mitigationStrategies,
    };
  }

  /**
   * Assesses technical implementation risk
   */
  private assessTechnicalRisk(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): RiskLevel {
    let riskScore = 0;
    
    // System complexity risk
    if (formData.systemsUsed.length > 5) riskScore += 2;
    else if (formData.systemsUsed.length > 3) riskScore += 1;
    
    // Technology complexity risk
    const hasComplexTech = opportunities.some(opp => 
      opp.recommendedTechnologies.some(tech => 
        tech.technology.toLowerCase().includes('machine learning') ||
        tech.technology.toLowerCase().includes('computer vision') ||
        tech.technology.toLowerCase().includes('nlp')
      )
    );
    if (hasComplexTech) riskScore += 2;
    
    // Data availability risk
    const avgDataAvailability = opportunities.reduce((sum, opp) => 
      sum + opp.scoringFactors.dataAvailability, 0) / opportunities.length;
    if (avgDataAvailability < 5) riskScore += 2;
    else if (avgDataAvailability < 7) riskScore += 1;
    
    // Technical feasibility risk
    const avgTechnicalFeasibility = opportunities.reduce((sum, opp) => 
      sum + opp.scoringFactors.technicalFeasibility, 0) / opportunities.length;
    if (avgTechnicalFeasibility < 5) riskScore += 2;
    else if (avgTechnicalFeasibility < 7) riskScore += 1;
    
    if (riskScore >= 4) return 'High';
    if (riskScore >= 2) return 'Medium';
    return 'Low';
  }

  /**
   * Assesses operational risk
   */
  private assessOperationalRisk(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): RiskLevel {
    let riskScore = 0;
    
    // Process volume risk
    const isHighVolume = formData.volumes.frequency === 'daily' && formData.volumes.volume > 1000;
    if (isHighVolume) riskScore += 1;
    
    // People impact risk
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    if (totalPeople > 50) riskScore += 2;
    else if (totalPeople > 20) riskScore += 1;
    
    // Error rate risk
    if (formData.errorReworkPercentage && formData.errorReworkPercentage > 20) riskScore += 2;
    else if (formData.errorReworkPercentage && formData.errorReworkPercentage > 10) riskScore += 1;
    
    // Business criticality risk
    const criticalKeywords = ['customer', 'revenue', 'compliance', 'financial'];
    const isCritical = criticalKeywords.some(keyword => 
      formData.processName.toLowerCase().includes(keyword)
    );
    if (isCritical) riskScore += 1;
    
    if (riskScore >= 4) return 'High';
    if (riskScore >= 2) return 'Medium';
    return 'Low';
  }

  /**
   * Assesses change management risk
   */
  private assessChangeManagementRisk(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): RiskLevel {
    let riskScore = 0;
    
    // Scale of change risk
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    if (totalPeople > 100) riskScore += 2;
    else if (totalPeople > 50) riskScore += 1;
    
    // Role seniority risk (higher roles = more resistance potential)
    const seniorRoles = ['CXO', 'CTO_CIO', 'DIRECTOR'];
    if (seniorRoles.includes(formData.role)) riskScore += 1;
    
    // Industry change readiness risk
    const conservativeIndustries = ['GOVERNMENT', 'BFSI', 'HEALTHCARE'];
    if (conservativeIndustries.includes(formData.industry)) riskScore += 1;
    
    // Process complexity change risk
    if (formData.steps.length > 10) riskScore += 1;
    
    // High business impact = higher change resistance
    const avgBusinessImpact = opportunities.reduce((sum, opp) => 
      sum + opp.scoringFactors.businessImpact, 0) / opportunities.length;
    if (avgBusinessImpact >= 8) riskScore += 1;
    
    if (riskScore >= 4) return 'High';
    if (riskScore >= 2) return 'Medium';
    return 'Low';
  }

  /**
   * Generates mitigation strategies based on risk assessment
   */
  private generateMitigationStrategies(
    technicalRisk: RiskLevel,
    operationalRisk: RiskLevel,
    changeManagementRisk: RiskLevel,
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string[] {
    const strategies: string[] = [];
    
    // Technical risk mitigation
    if (technicalRisk === 'High') {
      strategies.push('Conduct detailed technical feasibility study before implementation');
      strategies.push('Implement proof-of-concept for complex technologies');
      strategies.push('Establish dedicated technical architecture review board');
      strategies.push('Plan for additional technical resources and extended timelines');
    } else if (technicalRisk === 'Medium') {
      strategies.push('Perform technical risk assessment for each automation');
      strategies.push('Establish technical standards and best practices');
    }
    
    // Operational risk mitigation
    if (operationalRisk === 'High') {
      strategies.push('Implement comprehensive business continuity planning');
      strategies.push('Establish rollback procedures for all automations');
      strategies.push('Create detailed operational runbooks and monitoring');
      strategies.push('Plan phased rollout with extensive testing');
    } else if (operationalRisk === 'Medium') {
      strategies.push('Establish monitoring and alerting for automated processes');
      strategies.push('Create standard operating procedures for automation management');
    }
    
    // Change management risk mitigation
    if (changeManagementRisk === 'High') {
      strategies.push('Develop comprehensive change management and communication strategy');
      strategies.push('Establish executive sponsorship and change champions network');
      strategies.push('Implement extensive training and support programs');
      strategies.push('Plan for gradual transition with job retraining opportunities');
    } else if (changeManagementRisk === 'Medium') {
      strategies.push('Engage stakeholders early in the automation journey');
      strategies.push('Provide clear communication about benefits and impact');
    }
    
    // General mitigation strategies
    strategies.push('Start with pilot projects to build confidence and expertise');
    strategies.push('Establish governance framework for automation initiatives');
    strategies.push('Regular progress reviews and course correction mechanisms');
    
    return strategies;
  }

  /**
   * Generates change management recommendations
   */
  private generateChangeManagementRecommendations(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): ChangeManagementRecommendation {
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    
    const trainingRequirements = this.generateTrainingRequirements(opportunities, formData, totalPeople);
    const communicationStrategy = this.generateCommunicationStrategy(opportunities, formData, totalPeople);
    const stakeholderEngagement = this.generateStakeholderEngagement(opportunities, formData);
    const successFactors = this.generateSuccessFactors(opportunities, formData);

    return {
      trainingRequirements,
      communicationStrategy,
      stakeholderEngagement,
      successFactors,
    };
  }

  /**
   * Generates training requirements based on automation scope
   */
  private generateTrainingRequirements(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm,
    totalPeople: number
  ): string[] {
    const training: string[] = [];
    
    // Basic training for all affected users
    training.push('Automation awareness and benefits training for all affected staff');
    training.push('New process workflows and user interface training');
    
    // Role-specific training
    if (totalPeople > 20) {
      training.push('Train-the-trainer program for process champions');
      training.push('Supervisory training for team leads and managers');
    }
    
    // Technical training based on technologies
    const hasComplexTech = opportunities.some(opp => 
      opp.recommendedTechnologies.some(tech => 
        tech.technology.toLowerCase().includes('ai') ||
        tech.technology.toLowerCase().includes('machine learning')
      )
    );
    
    if (hasComplexTech) {
      training.push('AI/ML literacy training for business users');
      training.push('Advanced technical training for IT support staff');
    }
    
    // Ongoing support training
    training.push('Exception handling and escalation procedures');
    training.push('Continuous improvement and feedback mechanisms');
    
    // Industry-specific training
    if (formData.industry === 'HEALTHCARE') {
      training.push('Compliance and regulatory training for automated processes');
    } else if (formData.industry === 'BFSI') {
      training.push('Risk management and audit trail training');
    }
    
    return training;
  }

  /**
   * Generates communication strategy
   */
  private generateCommunicationStrategy(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm,
    totalPeople: number
  ): string[] {
    const communication: string[] = [];
    
    // Executive communication
    communication.push('Executive briefings on automation strategy and benefits');
    communication.push('Regular progress updates to leadership team');
    
    // Employee communication
    communication.push('All-hands meetings to announce automation initiatives');
    communication.push('Regular newsletters and updates on automation progress');
    communication.push('Success story sharing and celebration of wins');
    
    // Stakeholder-specific communication
    if (totalPeople > 50) {
      communication.push('Department-specific impact assessments and communications');
      communication.push('One-on-one sessions with significantly affected employees');
    }
    
    // Feedback mechanisms
    communication.push('Establish feedback channels and suggestion systems');
    communication.push('Regular pulse surveys to gauge employee sentiment');
    
    // Transparency initiatives
    communication.push('Open book approach on automation ROI and benefits');
    communication.push('Clear communication about job impact and retraining opportunities');
    
    return communication;
  }

  /**
   * Generates stakeholder engagement strategy
   */
  private generateStakeholderEngagement(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string[] {
    const engagement: string[] = [];
    
    // Core stakeholder engagement
    engagement.push('Form automation steering committee with key stakeholders');
    engagement.push('Identify and engage process champions in each affected area');
    engagement.push('Regular stakeholder workshops and feedback sessions');
    
    // Executive engagement
    engagement.push('Secure visible executive sponsorship and advocacy');
    engagement.push('Include automation metrics in executive dashboards');
    
    // Employee engagement
    engagement.push('Create employee advisory groups for automation initiatives');
    engagement.push('Implement suggestion and innovation programs');
    
    // External stakeholder engagement
    if (this.affectsCustomers(opportunities, formData)) {
      engagement.push('Customer communication about service improvements');
      engagement.push('Customer feedback collection on automated interactions');
    }
    
    // Union/representative engagement (if applicable)
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    if (totalPeople > 100) {
      engagement.push('Early engagement with employee representatives and unions');
      engagement.push('Collaborative approach to job transition and retraining');
    }
    
    return engagement;
  }

  /**
   * Generates success factors for change management
   */
  private generateSuccessFactors(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string[] {
    const factors: string[] = [];
    
    // Leadership factors
    factors.push('Strong and visible executive sponsorship throughout the journey');
    factors.push('Clear vision and communication of automation benefits');
    
    // Cultural factors
    factors.push('Foster culture of innovation and continuous improvement');
    factors.push('Celebrate early wins and success stories');
    
    // Operational factors
    factors.push('Adequate resources and timeline allocation');
    factors.push('Comprehensive training and support programs');
    
    // Technical factors
    factors.push('Robust technical implementation and testing');
    factors.push('Effective change management and rollback procedures');
    
    // People factors
    factors.push('Employee involvement in design and implementation');
    factors.push('Clear career development and retraining pathways');
    
    // Measurement factors
    factors.push('Regular measurement and communication of benefits');
    factors.push('Continuous feedback and improvement mechanisms');
    
    return factors;
  }

  /**
   * Generates success metrics and KPIs
   */
  private generateSuccessMetrics(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): SuccessMetrics {
    const kpis = this.generateKPIs(opportunities, formData);
    const measurementMethods = this.generateMeasurementMethods(opportunities, formData);
    const targetValues = this.generateTargetValues(opportunities, formData);
    const reviewFrequency = this.determineReviewFrequency(opportunities, formData);

    return {
      kpis,
      measurementMethods,
      targetValues,
      reviewFrequency,
    };
  }

  /**
   * Generates KPIs for measuring automation success
   */
  private generateKPIs(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string[] {
    const kpis: string[] = [];
    
    // Efficiency KPIs
    kpis.push('Process cycle time reduction percentage');
    kpis.push('Manual effort hours saved per month');
    kpis.push('Processing volume increase capacity');
    
    // Quality KPIs
    kpis.push('Error rate reduction percentage');
    kpis.push('Rework and correction time savings');
    kpis.push('First-time-right processing rate');
    
    // Financial KPIs
    kpis.push('Cost savings achieved vs. target');
    kpis.push('ROI realization percentage');
    kpis.push('Implementation cost vs. budget');
    
    // Employee KPIs
    kpis.push('Employee satisfaction with automated processes');
    kpis.push('Training completion rates');
    kpis.push('Employee productivity improvement');
    
    // Customer impact KPIs (if applicable)
    if (this.affectsCustomers(opportunities, formData)) {
      kpis.push('Customer satisfaction scores');
      kpis.push('Service response time improvement');
    }
    
    // Technical KPIs
    kpis.push('System uptime and reliability metrics');
    kpis.push('Automation success rate percentage');
    
    return kpis;
  }

  /**
   * Generates measurement methods for KPIs
   */
  private generateMeasurementMethods(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string[] {
    const methods: string[] = [];
    
    // Automated measurement methods
    methods.push('Automated dashboard reporting from process monitoring systems');
    methods.push('System logs and performance metrics collection');
    methods.push('Integration with existing business intelligence tools');
    
    // Manual measurement methods
    methods.push('Monthly business review meetings with stakeholder feedback');
    methods.push('Quarterly employee satisfaction surveys');
    methods.push('Regular process audits and quality assessments');
    
    // Comparative measurement methods
    methods.push('Before-and-after process performance comparisons');
    methods.push('Benchmarking against industry standards and best practices');
    
    // Customer measurement methods (if applicable)
    if (this.affectsCustomers(opportunities, formData)) {
      methods.push('Customer feedback surveys and Net Promoter Score tracking');
      methods.push('Customer service metrics and complaint analysis');
    }
    
    return methods;
  }

  /**
   * Generates target values for KPIs
   */
  private generateTargetValues(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): { [key: string]: string } {
    const targets: { [key: string]: string } = {};
    
    // Calculate targets based on opportunity characteristics
    const avgAutomationScore = this.calculateAverageAutomationScore(opportunities);
    const processComplexity = formData.steps.length;
    
    // Efficiency targets
    if (avgAutomationScore >= 2.5) { // High automation potential
      targets['Process cycle time reduction'] = '40-60%';
      targets['Manual effort reduction'] = '50-70%';
    } else {
      targets['Process cycle time reduction'] = '20-40%';
      targets['Manual effort reduction'] = '30-50%';
    }
    
    // Quality targets
    if (formData.errorReworkPercentage && formData.errorReworkPercentage > 10) {
      targets['Error rate reduction'] = '60-80%';
    } else {
      targets['Error rate reduction'] = '40-60%';
    }
    
    // Financial targets
    targets['ROI achievement'] = '12-18 months payback period';
    targets['Cost savings realization'] = '80-100% of projected savings';
    
    // Employee targets
    targets['Employee satisfaction'] = '4.0+ out of 5.0 rating';
    targets['Training completion'] = '95%+ completion rate';
    
    // Technical targets
    targets['System uptime'] = '99.5%+ availability';
    targets['Automation success rate'] = '95%+ successful executions';
    
    return targets;
  }

  /**
   * Determines review frequency based on automation scope
   */
  private determineReviewFrequency(
    opportunities: AutomationOpportunity[],
    formData: AutomationOpportunityForm
  ): string {
    const totalPeople = (formData.peopleInvolved.l1Agents || 0) + (formData.peopleInvolved.l2Agents || 0);
    const highImpactCount = opportunities.filter(opp => opp.automationScore === 'High').length;
    
    // High-impact or large-scale automations need more frequent reviews
    if (totalPeople > 50 || highImpactCount > 3) {
      return 'Weekly progress reviews, monthly stakeholder reviews, quarterly strategic reviews';
    } else if (totalPeople > 20 || highImpactCount > 1) {
      return 'Bi-weekly progress reviews, monthly stakeholder reviews, quarterly strategic reviews';
    } else {
      return 'Monthly progress reviews, quarterly stakeholder reviews, semi-annual strategic reviews';
    }
  }

  /**
   * Generates vendor and technology recommendations
   */
  private generateVendorRecommendations(opportunities: AutomationOpportunity[]): TechnologyRecommendation[] {
    const vendorRecommendations: TechnologyRecommendation[] = [];
    const technologiesUsed = new Set<string>();
    
    // Collect all unique technologies from opportunities
    opportunities.forEach(opp => {
      opp.recommendedTechnologies.forEach(tech => {
        if (!technologiesUsed.has(tech.technology)) {
          technologiesUsed.add(tech.technology);
          
          // Enhance with specific vendor recommendations
          const enhancedTech = this.enhanceWithVendorRecommendations(tech);
          vendorRecommendations.push(enhancedTech);
        }
      });
    });
    
    return vendorRecommendations;
  }

  /**
   * Enhances technology recommendations with specific vendor suggestions
   */
  private enhanceWithVendorRecommendations(tech: TechnologyRecommendation): TechnologyRecommendation {
    const vendorMap: { [key: string]: string[] } = {
      'RPA': ['UiPath', 'Automation Anywhere', 'Blue Prism', 'Microsoft Power Automate'],
      'Workflow Automation': ['Microsoft Power Automate', 'Zapier', 'ServiceNow', 'Nintex'],
      'Machine Learning': ['Microsoft Azure ML', 'AWS SageMaker', 'Google Cloud AI', 'DataRobot'],
      'Natural Language Processing': ['Microsoft Cognitive Services', 'AWS Comprehend', 'Google Cloud NLP', 'IBM Watson'],
      'Computer Vision': ['Microsoft Computer Vision', 'AWS Rekognition', 'Google Cloud Vision', 'OpenCV'],
      'Document Processing': ['Microsoft Form Recognizer', 'AWS Textract', 'ABBYY FlexiCapture', 'Kofax'],
      'Chatbots': ['Microsoft Bot Framework', 'AWS Lex', 'Google Dialogflow', 'IBM Watson Assistant'],
      'Business Intelligence': ['Microsoft Power BI', 'Tableau', 'Qlik Sense', 'AWS QuickSight'],
    };
    
    // Find matching vendors based on technology keywords
    let matchedVendors: string[] = [];
    
    Object.entries(vendorMap).forEach(([techType, vendors]) => {
      if (tech.technology.toLowerCase().includes(techType.toLowerCase()) ||
          tech.description.toLowerCase().includes(techType.toLowerCase())) {
        matchedVendors = [...matchedVendors, ...vendors];
      }
    });
    
    // Remove duplicates and limit to top 4 vendors
    const uniqueVendors = [...new Set(matchedVendors)].slice(0, 4);
    
    return {
      ...tech,
      vendors: uniqueVendors.length > 0 ? uniqueVendors : tech.vendors,
    };
  }

  // Helper methods
  private hasDataIntegration(opportunities: AutomationOpportunity[]): boolean {
    return opportunities.some(opp => 
      opp.recommendedTechnologies.some(tech => 
        tech.technology.toLowerCase().includes('data') ||
        tech.technology.toLowerCase().includes('integration')
      )
    );
  }

  private hasAIComponents(opportunities: AutomationOpportunity[]): boolean {
    return opportunities.some(opp => 
      opp.recommendedTechnologies.some(tech => 
        tech.technology.toLowerCase().includes('ai') ||
        tech.technology.toLowerCase().includes('machine learning') ||
        tech.technology.toLowerCase().includes('nlp') ||
        tech.technology.toLowerCase().includes('computer vision')
      )
    );
  }

  private hasComplexIntegrations(opportunities: AutomationOpportunity[], formData: AutomationOpportunityForm): boolean {
    return formData.systemsUsed.length > 3 || 
           opportunities.some(opp => opp.scoringFactors.technicalFeasibility < 6);
  }

  private affectsCustomers(opportunities: AutomationOpportunity[], formData: AutomationOpportunityForm): boolean {
    const customerKeywords = ['customer', 'client', 'service', 'support', 'sales'];
    return customerKeywords.some(keyword => 
      formData.processName.toLowerCase().includes(keyword) ||
      formData.endOutcome.toLowerCase().includes(keyword) ||
      formData.painPoints.some(pain => pain.toLowerCase().includes(keyword))
    );
  }

  private calculateAverageAutomationScore(opportunities: AutomationOpportunity[]): number {
    const scoreMap = { High: 3, Medium: 2, Low: 1 };
    const totalScore = opportunities.reduce((sum, opp) => sum + scoreMap[opp.automationScore], 0);
    return totalScore / opportunities.length;
  }
}