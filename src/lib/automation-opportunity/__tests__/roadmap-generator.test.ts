/**
 * Property-based tests for Roadmap Generator Service
 * Feature: ai-automation-opportunity-finder
 */

import * as fc from 'fast-check';
import { describe, it, expect } from '@jest/globals';
import { RoadmapGeneratorService } from '../roadmap-generator';
import { automationOpportunityFormArbitrary } from '../test-utils';
import {
  AutomationOpportunityForm,
  AutomationOpportunity,
  ImplementationRoadmap,
  ROIAnalysis,
  AutomationScore,
  ImplementationPhase,
  RiskLevel,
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
const automationOpportunitiesArbitrary = fc.array(automationOpportunityArbitrary, { minLength: 1, maxLength: 10 });

// Arbitrary for generating ROI Analysis (simplified for testing)
const roiAnalysisArbitrary: fc.Arbitrary<ROIAnalysis> = fc.record({
  scenarios: fc.record({
    conservative: fc.record({
      name: fc.constant('Conservative' as const),
      timeSavings: fc.record({
        hoursPerWeek: fc.float({ min: 0, max: 100 }),
        hoursPerMonth: fc.float({ min: 0, max: 400 }),
        hoursPerYear: fc.float({ min: 0, max: 5000 }),
        costSavingsPerYear: fc.float({ min: 0, max: 1000000 }),
      }),
      costReduction: fc.float({ min: 0, max: 500000 }),
      qualityImprovement: fc.record({
        errorReductionPercentage: fc.float({ min: 0, max: 100 }),
        qualityImprovementScore: fc.float({ min: 0, max: 10 }),
        customerSatisfactionImpact: fc.string({ minLength: 1, maxLength: 100 }),
        employeeSatisfactionImpact: fc.string({ minLength: 1, maxLength: 100 }),
      }),
      implementationCost: fc.float({ min: 1000, max: 1000000 }),
      paybackPeriod: fc.float({ min: 1, max: 60 }),
      netROI: fc.float({ min: -50, max: 500 }),
      assumptions: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { minLength: 1, maxLength: 5 }),
    }),
    expected: fc.record({
      name: fc.constant('Expected' as const),
      timeSavings: fc.record({
        hoursPerWeek: fc.float({ min: 0, max: 100 }),
        hoursPerMonth: fc.float({ min: 0, max: 400 }),
        hoursPerYear: fc.float({ min: 0, max: 5000 }),
        costSavingsPerYear: fc.float({ min: 0, max: 1000000 }),
      }),
      costReduction: fc.float({ min: 0, max: 500000 }),
      qualityImprovement: fc.record({
        errorReductionPercentage: fc.float({ min: 0, max: 100 }),
        qualityImprovementScore: fc.float({ min: 0, max: 10 }),
        customerSatisfactionImpact: fc.string({ minLength: 1, maxLength: 100 }),
        employeeSatisfactionImpact: fc.string({ minLength: 1, maxLength: 100 }),
      }),
      implementationCost: fc.float({ min: 1000, max: 1000000 }),
      paybackPeriod: fc.float({ min: 1, max: 60 }),
      netROI: fc.float({ min: -50, max: 500 }),
      assumptions: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { minLength: 1, maxLength: 5 }),
    }),
    aggressive: fc.record({
      name: fc.constant('Aggressive' as const),
      timeSavings: fc.record({
        hoursPerWeek: fc.float({ min: 0, max: 100 }),
        hoursPerMonth: fc.float({ min: 0, max: 400 }),
        hoursPerYear: fc.float({ min: 0, max: 5000 }),
        costSavingsPerYear: fc.float({ min: 0, max: 1000000 }),
      }),
      costReduction: fc.float({ min: 0, max: 500000 }),
      qualityImprovement: fc.record({
        errorReductionPercentage: fc.float({ min: 0, max: 100 }),
        qualityImprovementScore: fc.float({ min: 0, max: 10 }),
        customerSatisfactionImpact: fc.string({ minLength: 1, maxLength: 100 }),
        employeeSatisfactionImpact: fc.string({ minLength: 1, maxLength: 100 }),
      }),
      implementationCost: fc.float({ min: 1000, max: 1000000 }),
      paybackPeriod: fc.float({ min: 1, max: 60 }),
      netROI: fc.float({ min: -50, max: 500 }),
      assumptions: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { minLength: 1, maxLength: 5 }),
    }),
  }),
  totalROIProjection: fc.float({ min: -50, max: 500 }),
  recommendedScenario: fc.constantFrom('Conservative', 'Expected', 'Aggressive'),
});

describe('Roadmap Generator Service', () => {
  describe('Property 4: Implementation roadmap completeness', () => {
    it('should include three time phases, risk assessments, change management recommendations, success metrics, and vendor suggestions for any automation analysis', () => {
      // Feature: ai-automation-opportunity-finder, Property 4: Implementation roadmap completeness
      // Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5

      fc.assert(
        fc.property(
          automationOpportunityFormArbitrary,
          automationOpportunitiesArbitrary,
          roiAnalysisArbitrary,
          (formData: AutomationOpportunityForm, opportunities: AutomationOpportunity[], roiAnalysis: ROIAnalysis) => {
            // When automation analysis is complete
            const roadmapGenerator = new RoadmapGeneratorService();
            const roadmap: ImplementationRoadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

            // Then the roadmap should include all required components

            // Verify roadmap structure exists
            expect(roadmap).toBeDefined();
            expect(roadmap.phases).toBeDefined();
            expect(roadmap.riskAssessment).toBeDefined();
            expect(roadmap.changeManagement).toBeDefined();
            expect(roadmap.successMetrics).toBeDefined();
            expect(roadmap.vendorRecommendations).toBeDefined();

            // Verify three time phases (Requirement 4.1)
            expect(Array.isArray(roadmap.phases)).toBe(true);
            expect(roadmap.phases.length).toBe(3);

            const expectedPhases: ImplementationPhase[] = ['quick-wins', 'medium-term', 'long-term'];
            const expectedTimeframes = ['0-3 months', '3-6 months', '6-12 months'];

            roadmap.phases.forEach((phase, index) => {
              // Verify phase structure
              expect(phase.phase).toBe(expectedPhases[index]);
              expect(phase.timeframe).toBe(expectedTimeframes[index]);
              expect(Array.isArray(phase.opportunities)).toBe(true);
              expect(Array.isArray(phase.dependencies)).toBe(true);
              expect(Array.isArray(phase.resources)).toBe(true);
              expect(Array.isArray(phase.milestones)).toBe(true);

              // Verify phase has meaningful content
              expect(phase.dependencies.length).toBeGreaterThan(0);
              expect(phase.resources.length).toBeGreaterThan(0);
              expect(phase.milestones.length).toBeGreaterThan(0);

              // Verify all dependencies are non-empty strings
              phase.dependencies.forEach(dependency => {
                expect(typeof dependency).toBe('string');
                expect(dependency.length).toBeGreaterThan(0);
              });

              // Verify all resources are non-empty strings
              phase.resources.forEach(resource => {
                expect(typeof resource).toBe('string');
                expect(resource.length).toBeGreaterThan(0);
              });

              // Verify all milestones are non-empty strings
              phase.milestones.forEach(milestone => {
                expect(typeof milestone).toBe('string');
                expect(milestone.length).toBeGreaterThan(0);
              });
            });

            // Verify all opportunities are distributed across phases
            const totalOpportunitiesInPhases = roadmap.phases.reduce((sum, phase) => sum + phase.opportunities.length, 0);
            expect(totalOpportunitiesInPhases).toBe(opportunities.length);

            // Verify risk assessments covering technical, operational, and change management risks (Requirement 4.2)
            expect(roadmap.riskAssessment.technicalRisk).toBeDefined();
            expect(roadmap.riskAssessment.operationalRisk).toBeDefined();
            expect(roadmap.riskAssessment.changeManagementRisk).toBeDefined();
            expect(roadmap.riskAssessment.overallRisk).toBeDefined();
            expect(Array.isArray(roadmap.riskAssessment.mitigationStrategies)).toBe(true);

            const validRiskLevels: RiskLevel[] = ['Low', 'Medium', 'High'];
            expect(validRiskLevels).toContain(roadmap.riskAssessment.technicalRisk);
            expect(validRiskLevels).toContain(roadmap.riskAssessment.operationalRisk);
            expect(validRiskLevels).toContain(roadmap.riskAssessment.changeManagementRisk);
            expect(validRiskLevels).toContain(roadmap.riskAssessment.overallRisk);

            // Verify mitigation strategies are provided
            expect(roadmap.riskAssessment.mitigationStrategies.length).toBeGreaterThan(0);
            roadmap.riskAssessment.mitigationStrategies.forEach(strategy => {
              expect(typeof strategy).toBe('string');
              expect(strategy.length).toBeGreaterThan(0);
            });

            // Verify change management recommendations (Requirement 4.3)
            expect(Array.isArray(roadmap.changeManagement.trainingRequirements)).toBe(true);
            expect(Array.isArray(roadmap.changeManagement.communicationStrategy)).toBe(true);
            expect(Array.isArray(roadmap.changeManagement.stakeholderEngagement)).toBe(true);
            expect(Array.isArray(roadmap.changeManagement.successFactors)).toBe(true);

            // Verify change management components have content
            expect(roadmap.changeManagement.trainingRequirements.length).toBeGreaterThan(0);
            expect(roadmap.changeManagement.communicationStrategy.length).toBeGreaterThan(0);
            expect(roadmap.changeManagement.stakeholderEngagement.length).toBeGreaterThan(0);
            expect(roadmap.changeManagement.successFactors.length).toBeGreaterThan(0);

            // Verify all change management items are non-empty strings
            [...roadmap.changeManagement.trainingRequirements,
             ...roadmap.changeManagement.communicationStrategy,
             ...roadmap.changeManagement.stakeholderEngagement,
             ...roadmap.changeManagement.successFactors].forEach(item => {
              expect(typeof item).toBe('string');
              expect(item.length).toBeGreaterThan(0);
            });

            // Verify success metrics and KPIs (Requirement 4.4)
            expect(Array.isArray(roadmap.successMetrics.kpis)).toBe(true);
            expect(Array.isArray(roadmap.successMetrics.measurementMethods)).toBe(true);
            expect(typeof roadmap.successMetrics.targetValues).toBe('object');
            expect(typeof roadmap.successMetrics.reviewFrequency).toBe('string');

            // Verify success metrics have content
            expect(roadmap.successMetrics.kpis.length).toBeGreaterThan(0);
            expect(roadmap.successMetrics.measurementMethods.length).toBeGreaterThan(0);
            expect(roadmap.successMetrics.reviewFrequency.length).toBeGreaterThan(0);

            // Verify KPIs and measurement methods are non-empty strings
            roadmap.successMetrics.kpis.forEach(kpi => {
              expect(typeof kpi).toBe('string');
              expect(kpi.length).toBeGreaterThan(0);
            });

            roadmap.successMetrics.measurementMethods.forEach(method => {
              expect(typeof method).toBe('string');
              expect(method.length).toBeGreaterThan(0);
            });

            // Verify target values are meaningful
            Object.entries(roadmap.successMetrics.targetValues).forEach(([key, value]) => {
              expect(typeof key).toBe('string');
              expect(key.length).toBeGreaterThan(0);
              expect(typeof value).toBe('string');
              expect(value.length).toBeGreaterThan(0);
            });

            // Verify vendor recommendations (Requirement 4.5)
            expect(Array.isArray(roadmap.vendorRecommendations)).toBe(true);
            expect(roadmap.vendorRecommendations.length).toBeGreaterThan(0);

            roadmap.vendorRecommendations.forEach(vendor => {
              expect(typeof vendor.technology).toBe('string');
              expect(vendor.technology.length).toBeGreaterThan(0);
              expect(typeof vendor.description).toBe('string');
              expect(vendor.description.length).toBeGreaterThan(0);
              expect(typeof vendor.applicability).toBe('string');
              expect(vendor.applicability.length).toBeGreaterThan(0);
              expect(typeof vendor.estimatedEffort).toBe('string');
              expect(vendor.estimatedEffort.length).toBeGreaterThan(0);

              // Verify vendor suggestions are provided when available
              if (vendor.vendors) {
                expect(Array.isArray(vendor.vendors)).toBe(true);
                vendor.vendors.forEach(vendorName => {
                  expect(typeof vendorName).toBe('string');
                  expect(vendorName.length).toBeGreaterThan(0);
                });
              }
            });

            // Verify logical consistency in phase progression
            // Quick wins should generally have simpler opportunities
            const quickWinsPhase = roadmap.phases.find(p => p.phase === 'quick-wins');
            const longTermPhase = roadmap.phases.find(p => p.phase === 'long-term');

            if (quickWinsPhase && longTermPhase) {
              // Quick wins should have fewer dependencies than long-term
              expect(quickWinsPhase.dependencies.length).toBeLessThanOrEqual(longTermPhase.dependencies.length + 2);
              
              // Long-term should have more complex resource requirements
              expect(longTermPhase.resources.length).toBeGreaterThanOrEqual(quickWinsPhase.resources.length);
            }
          }
        ),
        { numRuns: 100 } // Run 100 iterations as specified in requirements
      );
    });

    it('should handle edge cases with minimal opportunities', () => {
      // Test with minimal valid form data and single opportunity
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

      const minimalROI: ROIAnalysis = {
        scenarios: {
          conservative: {
            name: 'Conservative',
            timeSavings: { hoursPerWeek: 1, hoursPerMonth: 4, hoursPerYear: 48, costSavingsPerYear: 1000 },
            costReduction: 500,
            qualityImprovement: { errorReductionPercentage: 10, qualityImprovementScore: 2, customerSatisfactionImpact: 'Low', employeeSatisfactionImpact: 'Low' },
            implementationCost: 5000,
            paybackPeriod: 12,
            netROI: 20,
            assumptions: ['Minimal automation'],
          },
          expected: {
            name: 'Expected',
            timeSavings: { hoursPerWeek: 2, hoursPerMonth: 8, hoursPerYear: 96, costSavingsPerYear: 2000 },
            costReduction: 1000,
            qualityImprovement: { errorReductionPercentage: 20, qualityImprovementScore: 4, customerSatisfactionImpact: 'Medium', employeeSatisfactionImpact: 'Medium' },
            implementationCost: 4000,
            paybackPeriod: 8,
            netROI: 50,
            assumptions: ['Standard automation'],
          },
          aggressive: {
            name: 'Aggressive',
            timeSavings: { hoursPerWeek: 3, hoursPerMonth: 12, hoursPerYear: 144, costSavingsPerYear: 3000 },
            costReduction: 1500,
            qualityImprovement: { errorReductionPercentage: 30, qualityImprovementScore: 6, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'High' },
            implementationCost: 3000,
            paybackPeriod: 4,
            netROI: 100,
            assumptions: ['Optimized automation'],
          },
        },
        totalROIProjection: 50,
        recommendedScenario: 'Expected',
      };

      const roadmapGenerator = new RoadmapGeneratorService();
      const roadmap = roadmapGenerator.generateRoadmap(minimalOpportunities, minimalFormData, minimalROI);

      // Should still generate complete roadmap
      expect(roadmap).toBeDefined();
      expect(roadmap.phases.length).toBe(3);
      expect(roadmap.riskAssessment).toBeDefined();
      expect(roadmap.changeManagement).toBeDefined();
      expect(roadmap.successMetrics).toBeDefined();
      expect(roadmap.vendorRecommendations.length).toBeGreaterThan(0);

      // Single opportunity should be placed in one phase
      const totalOpportunitiesInPhases = roadmap.phases.reduce((sum, phase) => sum + phase.opportunities.length, 0);
      expect(totalOpportunitiesInPhases).toBe(1);
    });

    it('should handle high-complexity scenarios with many opportunities', () => {
      // Test with complex form data and multiple high-impact opportunities
      const complexFormData: AutomationOpportunityForm = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        company: 'Large Enterprise',
        role: 'CXO',
        industry: 'BFSI',
        processName: 'Critical Customer Onboarding Process',
        processOwner: 'VP Operations',
        trigger: 'Customer application received',
        endOutcome: 'Customer fully onboarded',
        steps: Array.from({ length: 15 }, (_, i) => `Complex Step ${i + 1}`),
        volumes: {
          frequency: 'daily',
          volume: 1000,
          unit: 'applications',
        },
        peopleInvolved: {
          l1Agents: 50,
          l2Agents: 20,
          avgTimePerCase: 120,
          timeUnit: 'minutes',
          escalationRate: 15,
        },
        painPoints: ['High error rate', 'Long processing time', 'Customer complaints', 'Regulatory compliance issues'],
        systemsUsed: ['CRM', 'Core Banking', 'Document Management', 'Compliance System', 'Workflow Engine', 'Reporting System'],
        errorReworkPercentage: 25,
        constraints: ['Regulatory compliance', 'Data privacy', 'System integration complexity'],
        budgetRange: {
          min: 500000,
          max: 2000000,
          currency: 'USD',
        },
      };

      const complexOpportunities: AutomationOpportunity[] = Array.from({ length: 8 }, (_, i) => ({
        processName: `Process ${i + 1}`,
        automationScore: (i % 3 === 0 ? 'High' : i % 3 === 1 ? 'Medium' : 'Low') as AutomationScore,
        scoringFactors: {
          repetitiveness: 8 + (i % 3),
          ruleBasedDecisions: 7 + (i % 4),
          dataAvailability: 6 + (i % 5),
          technicalFeasibility: 5 + (i % 6),
          businessImpact: 8 + (i % 3),
        },
        recommendedTechnologies: [{
          technology: i % 2 === 0 ? 'Machine Learning' : 'RPA',
          description: 'Advanced automation technology',
          applicability: 'Complex business processes',
          estimatedEffort: '6-12 months',
        }],
        estimatedEffort: '6-12 months',
        priority: i + 1,
        potentialImpact: 'High business impact',
      }));

      const complexROI: ROIAnalysis = {
        scenarios: {
          conservative: {
            name: 'Conservative',
            timeSavings: { hoursPerWeek: 100, hoursPerMonth: 400, hoursPerYear: 4800, costSavingsPerYear: 500000 },
            costReduction: 300000,
            qualityImprovement: { errorReductionPercentage: 60, qualityImprovementScore: 8, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'High' },
            implementationCost: 1500000,
            paybackPeriod: 18,
            netROI: 200,
            assumptions: ['Conservative estimates'],
          },
          expected: {
            name: 'Expected',
            timeSavings: { hoursPerWeek: 150, hoursPerMonth: 600, hoursPerYear: 7200, costSavingsPerYear: 750000 },
            costReduction: 500000,
            qualityImprovement: { errorReductionPercentage: 75, qualityImprovementScore: 9, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'Very High' },
            implementationCost: 1200000,
            paybackPeriod: 12,
            netROI: 350,
            assumptions: ['Expected performance'],
          },
          aggressive: {
            name: 'Aggressive',
            timeSavings: { hoursPerWeek: 200, hoursPerMonth: 800, hoursPerYear: 9600, costSavingsPerYear: 1000000 },
            costReduction: 700000,
            qualityImprovement: { errorReductionPercentage: 90, qualityImprovementScore: 10, customerSatisfactionImpact: 'Exceptional', employeeSatisfactionImpact: 'Exceptional' },
            implementationCost: 1000000,
            paybackPeriod: 8,
            netROI: 500,
            assumptions: ['Optimistic scenario'],
          },
        },
        totalROIProjection: 350,
        recommendedScenario: 'Expected',
      };

      const roadmapGenerator = new RoadmapGeneratorService();
      const roadmap = roadmapGenerator.generateRoadmap(complexOpportunities, complexFormData, complexROI);

      // Should generate comprehensive roadmap for complex scenario
      expect(roadmap).toBeDefined();
      expect(roadmap.phases.length).toBe(3);

      // Should have higher risk levels due to complexity
      const riskLevels = ['Low', 'Medium', 'High'];
      expect(riskLevels).toContain(roadmap.riskAssessment.overallRisk);

      // Should have more comprehensive change management due to scale
      expect(roadmap.changeManagement.trainingRequirements.length).toBeGreaterThan(3);
      expect(roadmap.changeManagement.communicationStrategy.length).toBeGreaterThan(3);
      expect(roadmap.changeManagement.stakeholderEngagement.length).toBeGreaterThan(3);

      // Should have more mitigation strategies due to higher risk
      expect(roadmap.riskAssessment.mitigationStrategies.length).toBeGreaterThan(5);

      // All opportunities should be distributed
      const totalOpportunitiesInPhases = roadmap.phases.reduce((sum, phase) => sum + phase.opportunities.length, 0);
      expect(totalOpportunitiesInPhases).toBe(complexOpportunities.length);
    });
  });

  // Unit tests for specific roadmap generation functionality
  describe('Unit Tests for Roadmap Generation', () => {
    let roadmapGenerator: RoadmapGeneratorService;

    beforeEach(() => {
      roadmapGenerator = new RoadmapGeneratorService();
    });

    describe('Phase categorization logic', () => {
      it('should categorize high automation score opportunities with high feasibility as quick wins', () => {
        const formData: AutomationOpportunityForm = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Test Company',
          role: 'BUSINESS_ANALYST',
          industry: 'TECHNOLOGY',
          processName: 'Simple Process',
          processOwner: 'Test Owner',
          trigger: 'Manual trigger',
          endOutcome: 'Process completed',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'], // Simple process
          volumes: { frequency: 'daily', volume: 10, unit: 'transactions' },
          peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
          painPoints: ['Slow process'],
          systemsUsed: ['Simple system'], // Low complexity
          constraints: [],
          budgetRange: { min: 10000, max: 50000, currency: 'USD' },
        };

        const opportunities: AutomationOpportunity[] = [{
          processName: 'Simple Process',
          automationScore: 'High',
          scoringFactors: {
            repetitiveness: 9,
            ruleBasedDecisions: 8,
            dataAvailability: 8,
            technicalFeasibility: 9, // High feasibility
            businessImpact: 7,
          },
          recommendedTechnologies: [{
            technology: 'RPA', // Simple technology
            description: 'Robotic Process Automation',
            applicability: 'Repetitive tasks',
            estimatedEffort: '2 months',
          }],
          estimatedEffort: '2 months',
          priority: 1,
          potentialImpact: 'High impact',
        }];

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 10, hoursPerMonth: 40, hoursPerYear: 480, costSavingsPerYear: 10000 }, costReduction: 5000, qualityImprovement: { errorReductionPercentage: 20, qualityImprovementScore: 5, customerSatisfactionImpact: 'Medium', employeeSatisfactionImpact: 'Medium' }, implementationCost: 20000, paybackPeriod: 12, netROI: 50, assumptions: ['Conservative estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 15, hoursPerMonth: 60, hoursPerYear: 720, costSavingsPerYear: 15000 }, costReduction: 7500, qualityImprovement: { errorReductionPercentage: 30, qualityImprovementScore: 7, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'High' }, implementationCost: 18000, paybackPeriod: 8, netROI: 75, assumptions: ['Expected performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 20, hoursPerMonth: 80, hoursPerYear: 960, costSavingsPerYear: 20000 }, costReduction: 10000, qualityImprovement: { errorReductionPercentage: 40, qualityImprovementScore: 9, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'Very High' }, implementationCost: 15000, paybackPeriod: 6, netROI: 100, assumptions: ['Optimistic scenario'] },
          },
          totalROIProjection: 75,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should be categorized as quick wins
        const quickWinsPhase = roadmap.phases.find(p => p.phase === 'quick-wins');
        expect(quickWinsPhase).toBeDefined();
        expect(quickWinsPhase!.opportunities.length).toBe(1);
        expect(quickWinsPhase!.opportunities[0].processName).toBe('Simple Process');
      });

      it('should categorize low feasibility opportunities as long-term', () => {
        const formData: AutomationOpportunityForm = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Large Enterprise',
          role: 'CXO',
          industry: 'BFSI',
          processName: 'Complex Critical Process',
          processOwner: 'VP Operations',
          trigger: 'Complex trigger',
          endOutcome: 'Critical outcome',
          steps: Array.from({ length: 12 }, (_, i) => `Complex Step ${i + 1}`), // Complex process
          volumes: { frequency: 'daily', volume: 1000, unit: 'transactions' },
          peopleInvolved: { l1Agents: 50, l2Agents: 20, avgTimePerCase: 120, timeUnit: 'minutes' },
          painPoints: ['High complexity', 'Regulatory requirements'],
          systemsUsed: ['System 1', 'System 2', 'System 3', 'System 4', 'System 5', 'System 6'], // High complexity
          constraints: ['Regulatory compliance', 'Security requirements'],
          budgetRange: { min: 100000, max: 500000, currency: 'USD' },
        };

        const opportunities: AutomationOpportunity[] = [{
          processName: 'Complex Critical Process',
          automationScore: 'Medium',
          scoringFactors: {
            repetitiveness: 6,
            ruleBasedDecisions: 5,
            dataAvailability: 4,
            technicalFeasibility: 3, // Low feasibility
            businessImpact: 9,
          },
          recommendedTechnologies: [{
            technology: 'Machine Learning', // Complex technology
            description: 'Advanced ML algorithms',
            applicability: 'Complex decision making',
            estimatedEffort: '12 months',
          }],
          estimatedEffort: '12 months',
          priority: 1,
          potentialImpact: 'Very high impact',
        }];

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 50, hoursPerMonth: 200, hoursPerYear: 2400, costSavingsPerYear: 100000 }, costReduction: 50000, qualityImprovement: { errorReductionPercentage: 30, qualityImprovementScore: 6, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'Medium' }, implementationCost: 300000, paybackPeriod: 24, netROI: 100, assumptions: ['Conservative estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 75, hoursPerMonth: 300, hoursPerYear: 3600, costSavingsPerYear: 150000 }, costReduction: 75000, qualityImprovement: { errorReductionPercentage: 50, qualityImprovementScore: 8, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'High' }, implementationCost: 250000, paybackPeriod: 18, netROI: 200, assumptions: ['Expected performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 100, hoursPerMonth: 400, hoursPerYear: 4800, costSavingsPerYear: 200000 }, costReduction: 100000, qualityImprovement: { errorReductionPercentage: 70, qualityImprovementScore: 10, customerSatisfactionImpact: 'Exceptional', employeeSatisfactionImpact: 'Very High' }, implementationCost: 200000, paybackPeriod: 12, netROI: 300, assumptions: ['Optimistic scenario'] },
          },
          totalROIProjection: 200,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should be categorized as long-term
        const longTermPhase = roadmap.phases.find(p => p.phase === 'long-term');
        expect(longTermPhase).toBeDefined();
        expect(longTermPhase!.opportunities.length).toBe(1);
        expect(longTermPhase!.opportunities[0].processName).toBe('Complex Critical Process');
      });

      it('should distribute multiple opportunities across appropriate phases', () => {
        const formData: AutomationOpportunityForm = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Test Company',
          role: 'BUSINESS_ANALYST',
          industry: 'TECHNOLOGY',
          processName: 'Mixed Processes',
          processOwner: 'Test Owner',
          trigger: 'Various triggers',
          endOutcome: 'Various outcomes',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5', 'Step 6', 'Step 7'],
          volumes: { frequency: 'daily', volume: 100, unit: 'transactions' },
          peopleInvolved: { l1Agents: 10, l2Agents: 5, avgTimePerCase: 60, timeUnit: 'minutes' },
          painPoints: ['Various issues'],
          systemsUsed: ['System 1', 'System 2', 'System 3'],
          constraints: [],
          budgetRange: { min: 50000, max: 200000, currency: 'USD' },
        };

        const opportunities: AutomationOpportunity[] = [
          {
            processName: 'Quick Win Process',
            automationScore: 'High',
            scoringFactors: { repetitiveness: 9, ruleBasedDecisions: 8, dataAvailability: 8, technicalFeasibility: 9, businessImpact: 7 },
            recommendedTechnologies: [{ technology: 'RPA', description: 'Simple RPA', applicability: 'Repetitive tasks', estimatedEffort: '1 month' }],
            estimatedEffort: '1 month',
            priority: 1,
            potentialImpact: 'High impact',
          },
          {
            processName: 'Medium Term Process',
            automationScore: 'Medium',
            scoringFactors: { repetitiveness: 6, ruleBasedDecisions: 6, dataAvailability: 6, technicalFeasibility: 6, businessImpact: 6 },
            recommendedTechnologies: [{ technology: 'Workflow Automation', description: 'Workflow tools', applicability: 'Process flows', estimatedEffort: '4 months' }],
            estimatedEffort: '4 months',
            priority: 2,
            potentialImpact: 'Medium impact',
          },
          {
            processName: 'Long Term Process',
            automationScore: 'Low',
            scoringFactors: { repetitiveness: 3, ruleBasedDecisions: 3, dataAvailability: 3, technicalFeasibility: 3, businessImpact: 8 },
            recommendedTechnologies: [{ technology: 'Machine Learning', description: 'Complex ML', applicability: 'Advanced analytics', estimatedEffort: '12 months' }],
            estimatedEffort: '12 months',
            priority: 3,
            potentialImpact: 'Transformational impact',
          },
        ];

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 30, hoursPerMonth: 120, hoursPerYear: 1440, costSavingsPerYear: 50000 }, costReduction: 25000, qualityImprovement: { errorReductionPercentage: 25, qualityImprovementScore: 6, customerSatisfactionImpact: 'Medium', employeeSatisfactionImpact: 'Medium' }, implementationCost: 100000, paybackPeriod: 18, netROI: 75, assumptions: ['Conservative estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 45, hoursPerMonth: 180, hoursPerYear: 2160, costSavingsPerYear: 75000 }, costReduction: 37500, qualityImprovement: { errorReductionPercentage: 40, qualityImprovementScore: 8, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'High' }, implementationCost: 80000, paybackPeriod: 12, netROI: 125, assumptions: ['Expected performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 60, hoursPerMonth: 240, hoursPerYear: 2880, costSavingsPerYear: 100000 }, costReduction: 50000, qualityImprovement: { errorReductionPercentage: 60, qualityImprovementScore: 10, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'Very High' }, implementationCost: 60000, paybackPeriod: 8, netROI: 200, assumptions: ['Optimistic scenario'] },
          },
          totalROIProjection: 125,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Verify all opportunities are distributed
        const totalOpportunitiesInPhases = roadmap.phases.reduce((sum, phase) => sum + phase.opportunities.length, 0);
        expect(totalOpportunitiesInPhases).toBe(3);

        // Verify each phase has appropriate content
        roadmap.phases.forEach(phase => {
          expect(phase.dependencies.length).toBeGreaterThan(0);
          expect(phase.resources.length).toBeGreaterThan(0);
          expect(phase.milestones.length).toBeGreaterThan(0);
        });
      });
    });

    describe('Risk assessment generation', () => {
      it('should generate high technical risk for complex systems and technologies', () => {
        const formData: AutomationOpportunityForm = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Test Company',
          role: 'BUSINESS_ANALYST',
          industry: 'TECHNOLOGY',
          processName: 'Complex Integration Process',
          processOwner: 'Test Owner',
          trigger: 'System trigger',
          endOutcome: 'Integration completed',
          steps: Array.from({ length: 15 }, (_, i) => `Step ${i + 1}`), // Many steps
          volumes: { frequency: 'daily', volume: 100, unit: 'transactions' },
          peopleInvolved: { avgTimePerCase: 60, timeUnit: 'minutes' },
          painPoints: ['Complex integrations'],
          systemsUsed: ['System 1', 'System 2', 'System 3', 'System 4', 'System 5', 'System 6'], // Many systems
          constraints: [],
          budgetRange: { min: 50000, max: 200000, currency: 'USD' },
        };

        const opportunities: AutomationOpportunity[] = [{
          processName: 'Complex Integration Process',
          automationScore: 'Medium',
          scoringFactors: {
            repetitiveness: 6,
            ruleBasedDecisions: 5,
            dataAvailability: 4, // Low data availability
            technicalFeasibility: 3, // Low technical feasibility
            businessImpact: 7,
          },
          recommendedTechnologies: [{
            technology: 'Machine Learning', // Complex technology
            description: 'Advanced ML for integration',
            applicability: 'Complex data processing',
            estimatedEffort: '8 months',
          }],
          estimatedEffort: '8 months',
          priority: 1,
          potentialImpact: 'High impact',
        }];

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 20, hoursPerMonth: 80, hoursPerYear: 960, costSavingsPerYear: 30000 }, costReduction: 15000, qualityImprovement: { errorReductionPercentage: 20, qualityImprovementScore: 5, customerSatisfactionImpact: 'Medium', employeeSatisfactionImpact: 'Medium' }, implementationCost: 80000, paybackPeriod: 24, netROI: 50, assumptions: ['Conservative estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 30, hoursPerMonth: 120, hoursPerYear: 1440, costSavingsPerYear: 45000 }, costReduction: 22500, qualityImprovement: { errorReductionPercentage: 35, qualityImprovementScore: 7, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'High' }, implementationCost: 70000, paybackPeriod: 18, netROI: 100, assumptions: ['Expected performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 40, hoursPerMonth: 160, hoursPerYear: 1920, costSavingsPerYear: 60000 }, costReduction: 30000, qualityImprovement: { errorReductionPercentage: 50, qualityImprovementScore: 9, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'Very High' }, implementationCost: 60000, paybackPeriod: 12, netROI: 150, assumptions: ['Optimistic scenario'] },
          },
          totalROIProjection: 100,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should have high technical risk
        expect(roadmap.riskAssessment.technicalRisk).toBe('High');
        expect(roadmap.riskAssessment.mitigationStrategies.length).toBeGreaterThan(5);
        
        // Should include technical risk mitigation strategies
        const technicalMitigationFound = roadmap.riskAssessment.mitigationStrategies.some(strategy => 
          strategy.toLowerCase().includes('technical') || 
          strategy.toLowerCase().includes('feasibility') ||
          strategy.toLowerCase().includes('proof-of-concept')
        );
        expect(technicalMitigationFound).toBe(true);
      });

      it('should generate high operational risk for high-volume processes with many people', () => {
        const formData: AutomationOpportunityForm = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Large Enterprise',
          role: 'DIRECTOR',
          industry: 'BFSI',
          processName: 'High Volume Customer Process',
          processOwner: 'Operations Manager',
          trigger: 'Customer request',
          endOutcome: 'Customer served',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
          volumes: { frequency: 'daily', volume: 5000, unit: 'transactions' }, // High volume
          peopleInvolved: { l1Agents: 100, l2Agents: 50, avgTimePerCase: 30, timeUnit: 'minutes' }, // Many people
          painPoints: ['High error rate'],
          systemsUsed: ['CRM', 'Core System'],
          errorReworkPercentage: 25, // High error rate
          constraints: [],
          budgetRange: { min: 200000, max: 1000000, currency: 'USD' },
        };

        const opportunities: AutomationOpportunity[] = [{
          processName: 'High Volume Customer Process',
          automationScore: 'High',
          scoringFactors: {
            repetitiveness: 9,
            ruleBasedDecisions: 8,
            dataAvailability: 7,
            technicalFeasibility: 7,
            businessImpact: 9,
          },
          recommendedTechnologies: [{
            technology: 'RPA',
            description: 'Robotic Process Automation',
            applicability: 'High volume processing',
            estimatedEffort: '6 months',
          }],
          estimatedEffort: '6 months',
          priority: 1,
          potentialImpact: 'Very high impact',
        }];

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 200, hoursPerMonth: 800, hoursPerYear: 9600, costSavingsPerYear: 500000 }, costReduction: 250000, qualityImprovement: { errorReductionPercentage: 60, qualityImprovementScore: 8, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'Medium' }, implementationCost: 500000, paybackPeriod: 12, netROI: 200, assumptions: ['Conservative estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 300, hoursPerMonth: 1200, hoursPerYear: 14400, costSavingsPerYear: 750000 }, costReduction: 375000, qualityImprovement: { errorReductionPercentage: 75, qualityImprovementScore: 9, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'High' }, implementationCost: 400000, paybackPeriod: 8, netROI: 350, assumptions: ['Expected performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 400, hoursPerMonth: 1600, hoursPerYear: 19200, costSavingsPerYear: 1000000 }, costReduction: 500000, qualityImprovement: { errorReductionPercentage: 90, qualityImprovementScore: 10, customerSatisfactionImpact: 'Exceptional', employeeSatisfactionImpact: 'Very High' }, implementationCost: 300000, paybackPeriod: 6, netROI: 500, assumptions: ['Optimistic scenario'] },
          },
          totalROIProjection: 350,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should have high operational risk
        expect(roadmap.riskAssessment.operationalRisk).toBe('High');
        
        // Should include operational risk mitigation strategies
        const operationalMitigationFound = roadmap.riskAssessment.mitigationStrategies.some(strategy => 
          strategy.toLowerCase().includes('operational') || 
          strategy.toLowerCase().includes('business continuity') ||
          strategy.toLowerCase().includes('rollback')
        );
        expect(operationalMitigationFound).toBe(true);
      });

      it('should generate appropriate change management risk based on scale and industry', () => {
        const formData: AutomationOpportunityForm = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Government Agency',
          role: 'CXO',
          industry: 'GOVERNMENT', // Conservative industry
          processName: 'Large Scale Government Process',
          processOwner: 'Department Head',
          trigger: 'Citizen request',
          endOutcome: 'Service delivered',
          steps: Array.from({ length: 12 }, (_, i) => `Step ${i + 1}`), // Complex process
          volumes: { frequency: 'daily', volume: 1000, unit: 'applications' },
          peopleInvolved: { l1Agents: 200, l2Agents: 100, avgTimePerCase: 90, timeUnit: 'minutes' }, // Many people
          painPoints: ['Bureaucratic delays', 'Manual processes'],
          systemsUsed: ['Legacy System 1', 'Legacy System 2', 'Database'],
          constraints: ['Regulatory compliance', 'Security clearance'],
          budgetRange: { min: 500000, max: 2000000, currency: 'USD' },
        };

        const opportunities: AutomationOpportunity[] = [{
          processName: 'Large Scale Government Process',
          automationScore: 'Medium',
          scoringFactors: {
            repetitiveness: 7,
            ruleBasedDecisions: 6,
            dataAvailability: 5,
            technicalFeasibility: 5,
            businessImpact: 9, // High business impact
          },
          recommendedTechnologies: [{
            technology: 'Workflow Automation',
            description: 'Government workflow automation',
            applicability: 'Citizen services',
            estimatedEffort: '18 months',
          }],
          estimatedEffort: '18 months',
          priority: 1,
          potentialImpact: 'Transformational impact',
        }];

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 300, hoursPerMonth: 1200, hoursPerYear: 14400, costSavingsPerYear: 800000 }, costReduction: 400000, qualityImprovement: { errorReductionPercentage: 40, qualityImprovementScore: 7, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'Medium' }, implementationCost: 1200000, paybackPeriod: 18, netROI: 150, assumptions: ['Conservative government estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 450, hoursPerMonth: 1800, hoursPerYear: 21600, costSavingsPerYear: 1200000 }, costReduction: 600000, qualityImprovement: { errorReductionPercentage: 60, qualityImprovementScore: 8, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'High' }, implementationCost: 1000000, paybackPeriod: 12, netROI: 250, assumptions: ['Expected government performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 600, hoursPerMonth: 2400, hoursPerYear: 28800, costSavingsPerYear: 1600000 }, costReduction: 800000, qualityImprovement: { errorReductionPercentage: 80, qualityImprovementScore: 9, customerSatisfactionImpact: 'Exceptional', employeeSatisfactionImpact: 'Very High' }, implementationCost: 800000, paybackPeriod: 8, netROI: 400, assumptions: ['Optimistic government scenario'] },
          },
          totalROIProjection: 250,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should have high change management risk due to scale, conservative industry, and senior role
        expect(roadmap.riskAssessment.changeManagementRisk).toBe('High');
        
        // Should include change management risk mitigation strategies
        const changeMitigationFound = roadmap.riskAssessment.mitigationStrategies.some(strategy => 
          strategy.toLowerCase().includes('change management') || 
          strategy.toLowerCase().includes('communication') ||
          strategy.toLowerCase().includes('training')
        );
        expect(changeMitigationFound).toBe(true);
      });
    });

    describe('Vendor recommendation matching', () => {
      it('should match RPA technologies to appropriate vendors', () => {
        const opportunities: AutomationOpportunity[] = [{
          processName: 'RPA Process',
          automationScore: 'High',
          scoringFactors: { repetitiveness: 9, ruleBasedDecisions: 8, dataAvailability: 7, technicalFeasibility: 8, businessImpact: 7 },
          recommendedTechnologies: [{
            technology: 'RPA',
            description: 'Robotic Process Automation for repetitive tasks',
            applicability: 'Data entry and processing',
            estimatedEffort: '3 months',
          }],
          estimatedEffort: '3 months',
          priority: 1,
          potentialImpact: 'High impact',
        }];

        const formData: AutomationOpportunityForm = {
          firstName: 'Test', lastName: 'User', email: 'test@example.com', company: 'Test Company', role: 'BUSINESS_ANALYST', industry: 'TECHNOLOGY',
          processName: 'RPA Process', processOwner: 'Test Owner', trigger: 'Manual trigger', endOutcome: 'Process completed',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'], volumes: { frequency: 'daily', volume: 50, unit: 'transactions' },
          peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' }, painPoints: ['Manual work'], systemsUsed: ['System 1'],
          constraints: [], budgetRange: { min: 20000, max: 100000, currency: 'USD' },
        };

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 10, hoursPerMonth: 40, hoursPerYear: 480, costSavingsPerYear: 15000 }, costReduction: 7500, qualityImprovement: { errorReductionPercentage: 25, qualityImprovementScore: 6, customerSatisfactionImpact: 'Medium', employeeSatisfactionImpact: 'Medium' }, implementationCost: 30000, paybackPeriod: 18, netROI: 50, assumptions: ['Conservative RPA estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 15, hoursPerMonth: 60, hoursPerYear: 720, costSavingsPerYear: 22500 }, costReduction: 11250, qualityImprovement: { errorReductionPercentage: 40, qualityImprovementScore: 8, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'High' }, implementationCost: 25000, paybackPeriod: 12, netROI: 100, assumptions: ['Expected RPA performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 20, hoursPerMonth: 80, hoursPerYear: 960, costSavingsPerYear: 30000 }, costReduction: 15000, qualityImprovement: { errorReductionPercentage: 60, qualityImprovementScore: 9, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'Very High' }, implementationCost: 20000, paybackPeriod: 8, netROI: 150, assumptions: ['Optimistic RPA scenario'] },
          },
          totalROIProjection: 100,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should have vendor recommendations for RPA
        expect(roadmap.vendorRecommendations.length).toBeGreaterThan(0);
        
        const rpaVendor = roadmap.vendorRecommendations.find(vendor => 
          vendor.technology.toLowerCase().includes('rpa')
        );
        expect(rpaVendor).toBeDefined();
        expect(rpaVendor!.vendors).toBeDefined();
        expect(rpaVendor!.vendors!.length).toBeGreaterThan(0);
        
        // Should include known RPA vendors
        const expectedRPAVendors = ['UiPath', 'Automation Anywhere', 'Blue Prism', 'Microsoft Power Automate'];
        const hasExpectedVendor = rpaVendor!.vendors!.some(vendor => 
          expectedRPAVendors.includes(vendor)
        );
        expect(hasExpectedVendor).toBe(true);
      });

      it('should match Machine Learning technologies to appropriate vendors', () => {
        const opportunities: AutomationOpportunity[] = [{
          processName: 'ML Process',
          automationScore: 'Medium',
          scoringFactors: { repetitiveness: 6, ruleBasedDecisions: 5, dataAvailability: 7, technicalFeasibility: 6, businessImpact: 8 },
          recommendedTechnologies: [{
            technology: 'Machine Learning',
            description: 'ML algorithms for predictive analytics',
            applicability: 'Data analysis and prediction',
            estimatedEffort: '6 months',
          }],
          estimatedEffort: '6 months',
          priority: 1,
          potentialImpact: 'High impact',
        }];

        const formData: AutomationOpportunityForm = {
          firstName: 'Test', lastName: 'User', email: 'test@example.com', company: 'Test Company', role: 'BUSINESS_ANALYST', industry: 'TECHNOLOGY',
          processName: 'ML Process', processOwner: 'Test Owner', trigger: 'Data trigger', endOutcome: 'Insights generated',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'], volumes: { frequency: 'daily', volume: 100, unit: 'records' },
          peopleInvolved: { avgTimePerCase: 60, timeUnit: 'minutes' }, painPoints: ['Manual analysis'], systemsUsed: ['Data System'],
          constraints: [], budgetRange: { min: 50000, max: 200000, currency: 'USD' },
        };

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 20, hoursPerMonth: 80, hoursPerYear: 960, costSavingsPerYear: 40000 }, costReduction: 20000, qualityImprovement: { errorReductionPercentage: 30, qualityImprovementScore: 7, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'Medium' }, implementationCost: 80000, paybackPeriod: 24, netROI: 75, assumptions: ['Conservative ML estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 30, hoursPerMonth: 120, hoursPerYear: 1440, costSavingsPerYear: 60000 }, costReduction: 30000, qualityImprovement: { errorReductionPercentage: 50, qualityImprovementScore: 8, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'High' }, implementationCost: 70000, paybackPeriod: 18, netROI: 150, assumptions: ['Expected ML performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 40, hoursPerMonth: 160, hoursPerYear: 1920, costSavingsPerYear: 80000 }, costReduction: 40000, qualityImprovement: { errorReductionPercentage: 70, qualityImprovementScore: 9, customerSatisfactionImpact: 'Exceptional', employeeSatisfactionImpact: 'Very High' }, implementationCost: 60000, paybackPeriod: 12, netROI: 250, assumptions: ['Optimistic ML scenario'] },
          },
          totalROIProjection: 150,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should have vendor recommendations for ML
        const mlVendor = roadmap.vendorRecommendations.find(vendor => 
          vendor.technology.toLowerCase().includes('machine learning')
        );
        expect(mlVendor).toBeDefined();
        expect(mlVendor!.vendors).toBeDefined();
        expect(mlVendor!.vendors!.length).toBeGreaterThan(0);
        
        // Should include known ML vendors
        const expectedMLVendors = ['Microsoft Azure ML', 'AWS SageMaker', 'Google Cloud AI', 'DataRobot'];
        const hasExpectedVendor = mlVendor!.vendors!.some(vendor => 
          expectedMLVendors.includes(vendor)
        );
        expect(hasExpectedVendor).toBe(true);
      });

      it('should handle multiple technology types and provide comprehensive vendor recommendations', () => {
        const opportunities: AutomationOpportunity[] = [
          {
            processName: 'Multi-Tech Process 1',
            automationScore: 'High',
            scoringFactors: { repetitiveness: 8, ruleBasedDecisions: 7, dataAvailability: 8, technicalFeasibility: 7, businessImpact: 8 },
            recommendedTechnologies: [
              { technology: 'RPA', description: 'Process automation', applicability: 'Repetitive tasks', estimatedEffort: '2 months' },
              { technology: 'Document Processing', description: 'OCR and document extraction', applicability: 'Document handling', estimatedEffort: '3 months' },
            ],
            estimatedEffort: '4 months',
            priority: 1,
            potentialImpact: 'High impact',
          },
          {
            processName: 'Multi-Tech Process 2',
            automationScore: 'Medium',
            scoringFactors: { repetitiveness: 6, ruleBasedDecisions: 6, dataAvailability: 7, technicalFeasibility: 6, businessImpact: 7 },
            recommendedTechnologies: [
              { technology: 'Natural Language Processing', description: 'Text analysis', applicability: 'Content processing', estimatedEffort: '4 months' },
              { technology: 'Chatbots', description: 'Customer service automation', applicability: 'Customer interactions', estimatedEffort: '3 months' },
            ],
            estimatedEffort: '5 months',
            priority: 2,
            potentialImpact: 'Medium impact',
          },
        ];

        const formData: AutomationOpportunityForm = {
          firstName: 'Test', lastName: 'User', email: 'test@example.com', company: 'Test Company', role: 'BUSINESS_ANALYST', industry: 'TECHNOLOGY',
          processName: 'Multi-Tech Processes', processOwner: 'Test Owner', trigger: 'Various triggers', endOutcome: 'Various outcomes',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'], volumes: { frequency: 'daily', volume: 200, unit: 'transactions' },
          peopleInvolved: { avgTimePerCase: 45, timeUnit: 'minutes' }, painPoints: ['Multiple issues'], systemsUsed: ['System 1', 'System 2'],
          constraints: [], budgetRange: { min: 100000, max: 300000, currency: 'USD' },
        };

        const roiAnalysis: ROIAnalysis = {
          scenarios: {
            conservative: { name: 'Conservative', timeSavings: { hoursPerWeek: 40, hoursPerMonth: 160, hoursPerYear: 1920, costSavingsPerYear: 80000 }, costReduction: 40000, qualityImprovement: { errorReductionPercentage: 35, qualityImprovementScore: 7, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'Medium' }, implementationCost: 150000, paybackPeriod: 24, netROI: 100, assumptions: ['Conservative multi-tech estimates'] },
            expected: { name: 'Expected', timeSavings: { hoursPerWeek: 60, hoursPerMonth: 240, hoursPerYear: 2880, costSavingsPerYear: 120000 }, costReduction: 60000, qualityImprovement: { errorReductionPercentage: 55, qualityImprovementScore: 8, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'High' }, implementationCost: 130000, paybackPeriod: 18, netROI: 200, assumptions: ['Expected multi-tech performance'] },
            aggressive: { name: 'Aggressive', timeSavings: { hoursPerWeek: 80, hoursPerMonth: 320, hoursPerYear: 3840, costSavingsPerYear: 160000 }, costReduction: 80000, qualityImprovement: { errorReductionPercentage: 75, qualityImprovementScore: 9, customerSatisfactionImpact: 'Exceptional', employeeSatisfactionImpact: 'Very High' }, implementationCost: 110000, paybackPeriod: 12, netROI: 300, assumptions: ['Optimistic multi-tech scenario'] },
          },
          totalROIProjection: 200,
          recommendedScenario: 'Expected',
        };

        const roadmap = roadmapGenerator.generateRoadmap(opportunities, formData, roiAnalysis);

        // Should have multiple vendor recommendations
        expect(roadmap.vendorRecommendations.length).toBeGreaterThan(2);
        
        // Should have unique technologies (no duplicates)
        const technologies = roadmap.vendorRecommendations.map(vendor => vendor.technology);
        const uniqueTechnologies = [...new Set(technologies)];
        expect(technologies.length).toBe(uniqueTechnologies.length);
        
        // Each vendor recommendation should have vendors assigned
        roadmap.vendorRecommendations.forEach(vendor => {
          expect(vendor.technology).toBeDefined();
          expect(vendor.description).toBeDefined();
          expect(vendor.applicability).toBeDefined();
          expect(vendor.estimatedEffort).toBeDefined();
          // Most should have vendor suggestions (some might not match the vendor map)
        });
      });
    });
  });
});