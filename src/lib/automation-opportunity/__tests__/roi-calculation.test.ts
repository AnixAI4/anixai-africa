/**
 * Property-based tests for ROI Calculation Service
 * Feature: ai-automation-opportunity-finder
 */

import * as fc from 'fast-check';
import { describe, it, expect } from '@jest/globals';
import { ROICalculationService } from '../roi-calculation';
import { automationOpportunityFormArbitrary } from '../test-utils';
import {
  AutomationOpportunityForm,
  AutomationOpportunity,
  ROIAnalysis,
  ROIScenario,
  AutomationScore,
} from '@/types/automation-opportunity';

// Arbitrary for generating automation opportunities
const automationOpportunityArbitrary: fc.Arbitrary<AutomationOpportunity> = fc.record({
  processName: fc.string({ minLength: 1, maxLength: 100 }),
  automationScore: fc.constantFrom('High', 'Medium', 'Low') as fc.Arbitrary<AutomationScore>,
  scoringFactors: fc.record({
    repetitiveness: fc.integer({ min: 0, max: 10 }),
    ruleBasedDecisions: fc.integer({ min: 0, max: 10 }),
    dataAvailability: fc.integer({ min: 0, max: 10 }),
    technicalFeasibility: fc.integer({ min: 0, max: 10 }),
    businessImpact: fc.integer({ min: 0, max: 10 }),
  }),
  recommendedTechnologies: fc.array(
    fc.record({
      technology: fc.string({ minLength: 1, maxLength: 50 }),
      description: fc.string({ minLength: 1, maxLength: 200 }),
      applicability: fc.string({ minLength: 1, maxLength: 100 }),
      estimatedEffort: fc.string({ minLength: 1, maxLength: 50 }),
      vendors: fc.option(fc.array(fc.string({ minLength: 1, maxLength: 50 }), { minLength: 1, maxLength: 5 })),
    }),
    { minLength: 1, maxLength: 5 }
  ),
  estimatedEffort: fc.string({ minLength: 1, maxLength: 100 }),
  priority: fc.integer({ min: 1, max: 10 }),
  potentialImpact: fc.string({ minLength: 1, maxLength: 200 }),
});

// Arbitrary for generating arrays of automation opportunities
const automationOpportunitiesArbitrary = fc.array(automationOpportunityArbitrary, { minLength: 1, maxLength: 5 });

describe('ROI Calculation Service', () => {
  describe('Property 3: ROI calculation completeness', () => {
    it('should generate three scenarios (Conservative, Expected, Aggressive) with all required financial metrics and assumptions for any identified automation opportunity', () => {
      // Feature: ai-automation-opportunity-finder, Property 3: ROI calculation completeness
      // Validates: Requirements 3.1, 3.2, 3.3, 3.4

      fc.assert(
        fc.property(
          automationOpportunityFormArbitrary,
          automationOpportunitiesArbitrary,
          (formData: AutomationOpportunityForm, opportunities: AutomationOpportunity[]) => {
            // When automation opportunities are identified
            const roiAnalysis: ROIAnalysis = ROICalculationService.calculateROI(formData, opportunities);

            // Then ROI calculations should generate three scenarios with all required financial metrics and assumptions

            // Verify ROI analysis structure exists
            expect(roiAnalysis).toBeDefined();
            expect(roiAnalysis.scenarios).toBeDefined();
            expect(roiAnalysis.totalROIProjection).toBeDefined();
            expect(roiAnalysis.recommendedScenario).toBeDefined();

            // Verify all three scenarios exist
            expect(roiAnalysis.scenarios.conservative).toBeDefined();
            expect(roiAnalysis.scenarios.expected).toBeDefined();
            expect(roiAnalysis.scenarios.aggressive).toBeDefined();

            // Verify each scenario has the correct name and all required components
            const scenarios: ROIScenario[] = [
              roiAnalysis.scenarios.conservative,
              roiAnalysis.scenarios.expected,
              roiAnalysis.scenarios.aggressive,
            ];

            const expectedNames = ['Conservative', 'Expected', 'Aggressive'];
            
            scenarios.forEach((scenario, index) => {
              // Verify scenario name
              expect(scenario.name).toBe(expectedNames[index]);

              // Verify time savings metrics (Requirement 3.1)
              expect(scenario.timeSavings).toBeDefined();
              expect(scenario.timeSavings.hoursPerWeek).toBeGreaterThanOrEqual(0);
              expect(scenario.timeSavings.hoursPerMonth).toBeGreaterThanOrEqual(0);
              expect(scenario.timeSavings.hoursPerYear).toBeGreaterThanOrEqual(0);
              expect(scenario.timeSavings.costSavingsPerYear).toBeGreaterThanOrEqual(0);

              // Verify cost reduction estimates (Requirement 3.1)
              expect(scenario.costReduction).toBeDefined();
              expect(typeof scenario.costReduction).toBe('number');
              expect(scenario.costReduction).toBeGreaterThanOrEqual(0);

              // Verify quality improvement metrics (Requirement 3.1, 3.4)
              expect(scenario.qualityImprovement).toBeDefined();
              expect(scenario.qualityImprovement.errorReductionPercentage).toBeGreaterThanOrEqual(0);
              expect(scenario.qualityImprovement.errorReductionPercentage).toBeLessThanOrEqual(100);
              expect(scenario.qualityImprovement.qualityImprovementScore).toBeGreaterThanOrEqual(0);
              expect(scenario.qualityImprovement.qualityImprovementScore).toBeLessThanOrEqual(10);
              expect(scenario.qualityImprovement.customerSatisfactionImpact).toBeDefined();
              expect(typeof scenario.qualityImprovement.customerSatisfactionImpact).toBe('string');
              expect(scenario.qualityImprovement.customerSatisfactionImpact.length).toBeGreaterThan(0);
              expect(scenario.qualityImprovement.employeeSatisfactionImpact).toBeDefined();
              expect(typeof scenario.qualityImprovement.employeeSatisfactionImpact).toBe('string');
              expect(scenario.qualityImprovement.employeeSatisfactionImpact.length).toBeGreaterThan(0);

              // Verify implementation costs (Requirement 3.3)
              expect(scenario.implementationCost).toBeDefined();
              expect(typeof scenario.implementationCost).toBe('number');
              expect(scenario.implementationCost).toBeGreaterThan(0);

              // Verify payback periods (Requirement 3.3)
              expect(scenario.paybackPeriod).toBeDefined();
              expect(typeof scenario.paybackPeriod).toBe('number');
              expect(scenario.paybackPeriod).toBeGreaterThan(0);

              // Verify net ROI projections (Requirement 3.3)
              expect(scenario.netROI).toBeDefined();
              expect(typeof scenario.netROI).toBe('number');

              // Verify clearly stated assumptions (Requirement 3.2)
              expect(scenario.assumptions).toBeDefined();
              expect(Array.isArray(scenario.assumptions)).toBe(true);
              expect(scenario.assumptions.length).toBeGreaterThan(0);
              scenario.assumptions.forEach(assumption => {
                expect(typeof assumption).toBe('string');
                expect(assumption.length).toBeGreaterThan(0);
              });
            });

            // Verify total ROI projection is calculated
            expect(typeof roiAnalysis.totalROIProjection).toBe('number');

            // Verify recommended scenario is one of the valid options
            expect(['Conservative', 'Expected', 'Aggressive']).toContain(roiAnalysis.recommendedScenario);

            // Verify scenario progression (Conservative should be most conservative)
            expect(roiAnalysis.scenarios.conservative.timeSavings.hoursPerYear)
              .toBeLessThanOrEqual(roiAnalysis.scenarios.expected.timeSavings.hoursPerYear);
            expect(roiAnalysis.scenarios.expected.timeSavings.hoursPerYear)
              .toBeLessThanOrEqual(roiAnalysis.scenarios.aggressive.timeSavings.hoursPerYear);

            // Verify implementation cost relationship (Conservative should have higher costs due to contingencies)
            expect(roiAnalysis.scenarios.conservative.implementationCost)
              .toBeGreaterThanOrEqual(roiAnalysis.scenarios.expected.implementationCost);
            expect(roiAnalysis.scenarios.expected.implementationCost)
              .toBeGreaterThanOrEqual(roiAnalysis.scenarios.aggressive.implementationCost);

            // Verify quality improvement progression
            expect(roiAnalysis.scenarios.conservative.qualityImprovement.errorReductionPercentage)
              .toBeLessThanOrEqual(roiAnalysis.scenarios.expected.qualityImprovement.errorReductionPercentage);
            expect(roiAnalysis.scenarios.expected.qualityImprovement.errorReductionPercentage)
              .toBeLessThanOrEqual(roiAnalysis.scenarios.aggressive.qualityImprovement.errorReductionPercentage);
          }
        ),
        { numRuns: 100 } // Run 100 iterations as specified in requirements
      );
    });

    it('should handle edge cases with minimal process data', () => {
      // Test with minimal valid form data
      const minimalFormData: AutomationOpportunityForm = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        company: 'Test Company',
        role: 'BUSINESS_ANALYST',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'Test Owner',
        trigger: 'Manual trigger',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily',
          volume: 1,
          unit: 'transaction',
        },
        peopleInvolved: {
          avgTimePerCase: 1,
          timeUnit: 'minutes',
        },
        painPoints: ['Slow process'],
        systemsUsed: ['Manual system'],
        constraints: [],
        budgetRange: {
          min: 1000,
          max: 10000,
          currency: 'USD',
        },
      };

      const minimalOpportunities: AutomationOpportunity[] = [{
        processName: 'Test Process',
        automationScore: 'Low',
        scoringFactors: {
          repetitiveness: 1,
          ruleBasedDecisions: 1,
          dataAvailability: 1,
          technicalFeasibility: 1,
          businessImpact: 1,
        },
        recommendedTechnologies: [{
          technology: 'Basic Automation',
          description: 'Simple automation tool',
          applicability: 'Basic tasks',
          estimatedEffort: '1 month',
        }],
        estimatedEffort: '1 month',
        priority: 1,
        potentialImpact: 'Low impact',
      }];

      const roiAnalysis = ROICalculationService.calculateROI(minimalFormData, minimalOpportunities);

      // Should still generate valid ROI analysis
      expect(roiAnalysis).toBeDefined();
      expect(roiAnalysis.scenarios.conservative).toBeDefined();
      expect(roiAnalysis.scenarios.expected).toBeDefined();
      expect(roiAnalysis.scenarios.aggressive).toBeDefined();
      expect(roiAnalysis.totalROIProjection).toBeDefined();
      expect(roiAnalysis.recommendedScenario).toBeDefined();
    });

    it('should handle empty opportunities array gracefully', () => {
      const formData: AutomationOpportunityForm = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        company: 'Test Company',
        role: 'BUSINESS_ANALYST',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'Test Owner',
        trigger: 'Manual trigger',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily',
          volume: 10,
          unit: 'transactions',
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes',
        },
        painPoints: ['Slow process'],
        systemsUsed: ['Manual system'],
        constraints: [],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD',
        },
      };

      const emptyOpportunities: AutomationOpportunity[] = [];

      const roiAnalysis = ROICalculationService.calculateROI(formData, emptyOpportunities);

      // Should still generate valid ROI analysis with default assumptions
      expect(roiAnalysis).toBeDefined();
      expect(roiAnalysis.scenarios.conservative).toBeDefined();
      expect(roiAnalysis.scenarios.expected).toBeDefined();
      expect(roiAnalysis.scenarios.aggressive).toBeDefined();
      expect(roiAnalysis.totalROIProjection).toBeDefined();
      expect(roiAnalysis.recommendedScenario).toBeDefined();

      // All scenarios should have valid values even with no opportunities
      [roiAnalysis.scenarios.conservative, roiAnalysis.scenarios.expected, roiAnalysis.scenarios.aggressive].forEach(scenario => {
        expect(scenario.timeSavings.hoursPerYear).toBeGreaterThanOrEqual(0);
        expect(scenario.implementationCost).toBeGreaterThan(0);
        expect(scenario.assumptions.length).toBeGreaterThan(0);
      });
    });
  });
});