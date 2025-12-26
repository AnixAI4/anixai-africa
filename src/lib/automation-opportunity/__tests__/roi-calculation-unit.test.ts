/**
 * Unit tests for ROI Calculation Service
 * Tests mathematical accuracy, scenario generation, and edge cases
 */

import { describe, it, expect } from '@jest/globals';
import { ROICalculationService } from '../roi-calculation';
import {
  AutomationOpportunityForm,
  AutomationOpportunity,
  ROIAnalysis,
} from '@/types/automation-opportunity';

describe('ROI Calculation Service - Unit Tests', () => {
  // Sample test data
  const sampleFormData: AutomationOpportunityForm = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    company: 'Test Company',
    role: 'BUSINESS_ANALYST',
    industry: 'TECHNOLOGY',
    processName: 'Invoice Processing',
    processOwner: 'Finance Team',
    trigger: 'Invoice received',
    endOutcome: 'Invoice processed and paid',
    steps: [
      'Receive invoice',
      'Validate invoice data',
      'Check approval limits',
      'Route for approval',
      'Process payment',
      'Update accounting system',
      'Send confirmation',
    ],
    volumes: {
      frequency: 'daily',
      volume: 100,
      unit: 'invoices',
    },
    peopleInvolved: {
      l1Agents: 5,
      l2Agents: 2,
      avgTimePerCase: 30,
      timeUnit: 'minutes',
      escalationRate: 15,
    },
    painPoints: ['Manual data entry', 'Approval delays', 'Error prone'],
    systemsUsed: ['ERP System', 'Email', 'Spreadsheets'],
    errorReworkPercentage: 10,
    constraints: ['Budget limitations', 'System integration'],
    budgetRange: {
      min: 50000,
      max: 150000,
      currency: 'USD',
    },
  };

  const sampleOpportunities: AutomationOpportunity[] = [
    {
      processName: 'Invoice Processing',
      automationScore: 'High',
      scoringFactors: {
        repetitiveness: 9,
        ruleBasedDecisions: 8,
        dataAvailability: 7,
        technicalFeasibility: 8,
        businessImpact: 9,
      },
      recommendedTechnologies: [
        {
          technology: 'RPA',
          description: 'Robotic Process Automation for invoice processing',
          applicability: 'Suitable for repetitive invoice tasks',
          estimatedEffort: '3-4 months',
          vendors: ['UiPath', 'Automation Anywhere'],
        },
        {
          technology: 'OCR',
          description: 'Optical Character Recognition for data extraction',
          applicability: 'Extract data from invoice documents',
          estimatedEffort: '2-3 months',
        },
      ],
      estimatedEffort: '4-6 months implementation',
      priority: 1,
      potentialImpact: 'High impact on processing speed and accuracy',
    },
  ];

  describe('Mathematical Accuracy Tests', () => {
    it('should calculate correct time savings for daily processes', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);

      // Verify time savings calculations
      const expectedScenario = roiAnalysis.scenarios.expected;
      
      // With 100 invoices/day, 250 working days, 5 L1 + 2 L2 agents, 30 min per case
      // Total annual hours = 100 * 250 * 7 * 0.5 = 87,500 hours
      // With 80% automation potential (expected scenario), savings should be significant
      expect(expectedScenario.timeSavings.hoursPerYear).toBeGreaterThan(10000);
      expect(expectedScenario.timeSavings.hoursPerMonth).toBe(
        Math.round((expectedScenario.timeSavings.hoursPerYear / 12) * 10) / 10
      );
      expect(expectedScenario.timeSavings.hoursPerWeek).toBe(
        Math.round((expectedScenario.timeSavings.hoursPerYear / 52) * 10) / 10
      );
    });

    it('should calculate correct cost savings based on industry rates', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);
      const expectedScenario = roiAnalysis.scenarios.expected;

      // Technology industry rate is $65/hour
      const expectedCostSavings = expectedScenario.timeSavings.hoursPerYear * 65;
      expect(expectedScenario.timeSavings.costSavingsPerYear).toBe(expectedCostSavings);
      expect(expectedScenario.costReduction).toBe(expectedCostSavings);
    });

    it('should calculate payback period correctly', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);
      
      Object.values(roiAnalysis.scenarios).forEach(scenario => {
        const expectedPaybackMonths = (scenario.implementationCost / scenario.costReduction) * 12;
        expect(scenario.paybackPeriod).toBeCloseTo(expectedPaybackMonths, 1);
      });
    });

    it('should calculate net ROI correctly', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);
      
      Object.values(roiAnalysis.scenarios).forEach(scenario => {
        const threeYearSavings = scenario.costReduction * 3;
        const netBenefit = threeYearSavings - scenario.implementationCost;
        const expectedROI = (netBenefit / scenario.implementationCost) * 100;
        expect(scenario.netROI).toBeCloseTo(expectedROI, 1);
      });
    });
  });

  describe('Scenario Generation Tests', () => {
    it('should generate three distinct scenarios with proper progression', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);
      
      const { conservative, expected, aggressive } = roiAnalysis.scenarios;

      // Verify scenario names
      expect(conservative.name).toBe('Conservative');
      expect(expected.name).toBe('Expected');
      expect(aggressive.name).toBe('Aggressive');

      // Verify progression: Conservative < Expected < Aggressive for benefits
      expect(conservative.timeSavings.hoursPerYear).toBeLessThanOrEqual(expected.timeSavings.hoursPerYear);
      expect(expected.timeSavings.hoursPerYear).toBeLessThanOrEqual(aggressive.timeSavings.hoursPerYear);

      // Verify progression: Conservative > Expected > Aggressive for costs (due to risk buffers)
      expect(conservative.implementationCost).toBeGreaterThanOrEqual(expected.implementationCost);
      expect(expected.implementationCost).toBeGreaterThanOrEqual(aggressive.implementationCost);

      // Verify quality improvements progression
      expect(conservative.qualityImprovement.errorReductionPercentage)
        .toBeLessThanOrEqual(expected.qualityImprovement.errorReductionPercentage);
      expect(expected.qualityImprovement.errorReductionPercentage)
        .toBeLessThanOrEqual(aggressive.qualityImprovement.errorReductionPercentage);
    });

    it('should include scenario-specific assumptions', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);
      
      Object.values(roiAnalysis.scenarios).forEach(scenario => {
        expect(scenario.assumptions).toBeDefined();
        expect(Array.isArray(scenario.assumptions)).toBe(true);
        expect(scenario.assumptions.length).toBeGreaterThan(3);
        
        // Each assumption should be a non-empty string
        scenario.assumptions.forEach(assumption => {
          expect(typeof assumption).toBe('string');
          expect(assumption.length).toBeGreaterThan(0);
        });
      });

      // Conservative should mention buffer/contingency
      expect(roiAnalysis.scenarios.conservative.assumptions.some(a => 
        a.toLowerCase().includes('buffer') || a.toLowerCase().includes('contingency')
      )).toBe(true);

      // Aggressive should mention optimization
      expect(roiAnalysis.scenarios.aggressive.assumptions.some(a => 
        a.toLowerCase().includes('optimized') || a.toLowerCase().includes('strong')
      )).toBe(true);
    });
  });

  describe('Edge Cases and Boundary Conditions', () => {
    it('should handle minimal process volumes', () => {
      const minimalFormData = {
        ...sampleFormData,
        volumes: {
          frequency: 'monthly' as const,
          volume: 1,
          unit: 'transaction',
        },
        peopleInvolved: {
          avgTimePerCase: 1,
          timeUnit: 'minutes' as const,
        },
      };

      const roiAnalysis = ROICalculationService.calculateROI(minimalFormData, sampleOpportunities);
      
      // Should still generate valid analysis
      expect(roiAnalysis.scenarios.conservative).toBeDefined();
      expect(roiAnalysis.scenarios.expected).toBeDefined();
      expect(roiAnalysis.scenarios.aggressive).toBeDefined();
      
      // Time savings should be minimal but positive
      expect(roiAnalysis.scenarios.expected.timeSavings.hoursPerYear).toBeGreaterThanOrEqual(0);
    });

    it('should handle high error rates correctly', () => {
      const highErrorFormData = {
        ...sampleFormData,
        errorReworkPercentage: 50, // Very high error rate
      };

      const roiAnalysis = ROICalculationService.calculateROI(highErrorFormData, sampleOpportunities);
      
      // Quality improvements should be significant
      Object.values(roiAnalysis.scenarios).forEach(scenario => {
        expect(scenario.qualityImprovement.errorReductionPercentage).toBeGreaterThanOrEqual(20);
        expect(scenario.qualityImprovement.qualityImprovementScore).toBeGreaterThanOrEqual(3.5);
      });
    });

    it('should handle different industries with appropriate hourly rates', () => {
      const industries = ['BFSI', 'HEALTHCARE', 'MANUFACTURING', 'GOVERNMENT'];
      
      industries.forEach(industry => {
        const industryFormData = {
          ...sampleFormData,
          industry: industry as any,
        };

        const roiAnalysis = ROICalculationService.calculateROI(industryFormData, sampleOpportunities);
        
        // Should generate valid analysis for each industry
        expect(roiAnalysis.scenarios.expected.timeSavings.costSavingsPerYear).toBeGreaterThan(0);
        expect(roiAnalysis.totalROIProjection).toBeDefined();
      });
    });

    it('should handle empty opportunities array', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, []);
      
      // Should still generate analysis with default assumptions
      expect(roiAnalysis.scenarios.conservative).toBeDefined();
      expect(roiAnalysis.scenarios.expected).toBeDefined();
      expect(roiAnalysis.scenarios.aggressive).toBeDefined();
      expect(roiAnalysis.totalROIProjection).toBeDefined();
      expect(roiAnalysis.recommendedScenario).toBeDefined();
    });

    it('should handle very large process volumes', () => {
      const largeVolumeFormData = {
        ...sampleFormData,
        volumes: {
          frequency: 'daily' as const,
          volume: 10000,
          unit: 'transactions',
        },
        peopleInvolved: {
          l1Agents: 100,
          l2Agents: 50,
          avgTimePerCase: 60,
          timeUnit: 'minutes' as const,
        },
      };

      const roiAnalysis = ROICalculationService.calculateROI(largeVolumeFormData, sampleOpportunities);
      
      // Should handle large volumes without errors
      expect(roiAnalysis.scenarios.expected.timeSavings.hoursPerYear).toBeGreaterThan(100000);
      expect(roiAnalysis.scenarios.expected.implementationCost).toBeGreaterThan(50000);
    });
  });

  describe('Enhanced Financial Metrics Tests', () => {
    it('should calculate detailed financial metrics correctly', () => {
      const implementationCost = 100000;
      const annualCostReduction = 80000;
      const qualityImprovements = {
        baseErrorReduction: 40,
        baseQualityScore: 8,
      };

      const detailedMetrics = ROICalculationService.calculateDetailedFinancialMetrics(
        implementationCost,
        annualCostReduction,
        qualityImprovements
      );

      // Verify all metrics are calculated
      expect(detailedMetrics.paybackPeriod).toBeDefined();
      expect(detailedMetrics.netROI).toBeDefined();
      expect(detailedMetrics.npv).toBeDefined();
      expect(detailedMetrics.irrEstimate).toBeDefined();
      expect(detailedMetrics.breakEvenPoint).toBeDefined();
      expect(detailedMetrics.qualityFinancialImpact).toBeDefined();
      expect(detailedMetrics.totalFinancialBenefit).toBeDefined();

      // Verify NPV calculation (should be positive for good investment)
      expect(detailedMetrics.npv).toBeGreaterThan(0);

      // Verify IRR estimate (should be reasonable percentage)
      expect(detailedMetrics.irrEstimate).toBeGreaterThanOrEqual(-20); // Allow negative IRR for poor investments
      expect(detailedMetrics.irrEstimate).toBeLessThan(200); // Less than 200%

      // Verify break-even point matches payback period
      expect(detailedMetrics.breakEvenPoint).toBeCloseTo(detailedMetrics.paybackPeriod, 1);
    });

    it('should calculate enhanced implementation cost breakdown', () => {
      const costBreakdown = ROICalculationService.calculateEnhancedImplementationCost(
        sampleFormData,
        sampleOpportunities
      );

      // Verify cost breakdown structure
      expect(costBreakdown.baseCost).toBeDefined();
      expect(costBreakdown.costBreakdown).toBeDefined();
      expect(costBreakdown.complexity).toBeDefined();
      expect(costBreakdown.riskAdjustedCost).toBeDefined();
      expect(costBreakdown.riskMultiplier).toBeDefined();

      // Verify cost breakdown components
      const breakdown = costBreakdown.costBreakdown;
      expect(breakdown.softwareLicensing).toBeGreaterThan(0);
      expect(breakdown.developmentServices).toBeGreaterThan(0);
      expect(breakdown.trainingAndChangeManagement).toBeGreaterThan(0);
      expect(breakdown.infrastructureAndIntegration).toBeGreaterThan(0);
      expect(breakdown.contingencyAndRisk).toBeGreaterThan(0);

      // Verify total adds up correctly
      const totalBreakdown = Object.values(breakdown).reduce((sum, cost) => sum + cost, 0);
      expect(costBreakdown.riskAdjustedCost).toBeCloseTo(
        totalBreakdown * costBreakdown.riskMultiplier,
        0
      );
    });
  });

  describe('Quality Metrics Tests', () => {
    it('should calculate process standardization impact correctly', () => {
      // Test with high standardization opportunity
      const highStandardizationFormData = {
        ...sampleFormData,
        steps: Array(12).fill('Process step'), // Many steps
        systemsUsed: ['System1', 'System2', 'System3', 'System4'], // Multiple systems
        painPoints: ['Inconsistent processes', 'Variable outcomes'], // Standardization pain points
      };

      const roiAnalysis = ROICalculationService.calculateROI(highStandardizationFormData, sampleOpportunities);
      
      // Should show higher quality improvement scores
      expect(roiAnalysis.scenarios.expected.qualityImprovement.qualityImprovementScore).toBeGreaterThanOrEqual(5.5);
    });

    it('should adjust quality metrics based on industry compliance requirements', () => {
      const complianceIndustries = ['BFSI', 'HEALTHCARE', 'GOVERNMENT'];
      
      complianceIndustries.forEach(industry => {
        const industryFormData = {
          ...sampleFormData,
          industry: industry as any,
          errorReworkPercentage: 15, // Higher error rate
        };

        const roiAnalysis = ROICalculationService.calculateROI(industryFormData, sampleOpportunities);
        
        // High compliance industries should show better quality improvements
        expect(roiAnalysis.scenarios.expected.qualityImprovement.errorReductionPercentage).toBeGreaterThanOrEqual(9);
      });
    });
  });

  describe('Total ROI Projection Tests', () => {
    it('should calculate weighted average ROI correctly', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);
      
      // Manual calculation of weighted average (Conservative 20%, Expected 60%, Aggressive 20%)
      const expectedWeightedROI = 
        roiAnalysis.scenarios.conservative.netROI * 0.2 +
        roiAnalysis.scenarios.expected.netROI * 0.6 +
        roiAnalysis.scenarios.aggressive.netROI * 0.2;
      
      expect(roiAnalysis.totalROIProjection).toBeCloseTo(expectedWeightedROI, 1);
    });

    it('should recommend appropriate scenario based on risk-return profile', () => {
      const roiAnalysis = ROICalculationService.calculateROI(sampleFormData, sampleOpportunities);
      
      // Recommended scenario should be one of the valid options
      expect(['Conservative', 'Expected', 'Aggressive']).toContain(roiAnalysis.recommendedScenario);
      
      // Should have logic behind the recommendation
      const recommendedScenarioData = roiAnalysis.scenarios[roiAnalysis.recommendedScenario.toLowerCase() as keyof typeof roiAnalysis.scenarios];
      expect(recommendedScenarioData).toBeDefined();
    });
  });
});