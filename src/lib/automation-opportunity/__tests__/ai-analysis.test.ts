/**
 * Property-based tests for AI Analysis Service
 * Feature: ai-automation-opportunity-finder
 */

import * as fc from 'fast-check';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import AIAnalysisService from '../ai-analysis';
import { automationOpportunityFormArbitrary } from '../test-utils';
import {
  AutomationOpportunityForm,
  AutomationAnalysisResult,
} from '@/types/automation-opportunity';

// Mock the Gemini AI to avoid actual API calls during testing
const mockAnalysisResponse = {
  processInventory: [{
    processName: "Test Process",
    currentState: "Manual process with multiple steps",
    painPoints: ["Time consuming", "Error prone"],
    volumeMetrics: {
      frequency: "daily",
      volume: 100,
      unit: "transactions"
    },
    resourceUtilization: {
      l1Agents: 5,
      l2Agents: 2,
      avgTimePerCase: 30,
      timeUnit: "minutes",
      escalationRate: 10
    }
  }],
  automationOpportunities: [{
    processName: "Test Process",
    automationScore: "High",
    scoringFactors: {
      repetitiveness: 8,
      ruleBasedDecisions: 7,
      dataAvailability: 6,
      technicalFeasibility: 8,
      businessImpact: 9
    },
    recommendedTechnologies: [{
      technology: "RPA",
      description: "Robotic Process Automation for repetitive tasks",
      applicability: "Suitable for rule-based operations",
      estimatedEffort: "3-4 months",
      vendors: ["UiPath", "Automation Anywhere"]
    }],
    estimatedEffort: "3-4 months implementation",
    priority: 1,
    potentialImpact: "High impact on efficiency and cost reduction"
  }],
  roiAnalysis: {
    scenarios: {
      conservative: {
        name: "Conservative",
        timeSavings: {
          hoursPerWeek: 20,
          hoursPerMonth: 80,
          hoursPerYear: 960,
          costSavingsPerYear: 48000
        },
        costReduction: 40000,
        qualityImprovement: {
          errorReductionPercentage: 30,
          qualityImprovementScore: 7,
          customerSatisfactionImpact: "Moderate improvement",
          employeeSatisfactionImpact: "Reduced manual work"
        },
        implementationCost: 100000,
        paybackPeriod: 24,
        netROI: 15,
        assumptions: ["Conservative adoption rate", "Minimal process changes"]
      },
      expected: {
        name: "Expected",
        timeSavings: {
          hoursPerWeek: 35,
          hoursPerMonth: 140,
          hoursPerYear: 1680,
          costSavingsPerYear: 84000
        },
        costReduction: 70000,
        qualityImprovement: {
          errorReductionPercentage: 50,
          qualityImprovementScore: 8,
          customerSatisfactionImpact: "Significant improvement",
          employeeSatisfactionImpact: "Higher job satisfaction"
        },
        implementationCost: 100000,
        paybackPeriod: 14,
        netROI: 35,
        assumptions: ["Expected adoption rate", "Standard implementation"]
      },
      aggressive: {
        name: "Aggressive",
        timeSavings: {
          hoursPerWeek: 50,
          hoursPerMonth: 200,
          hoursPerYear: 2400,
          costSavingsPerYear: 120000
        },
        costReduction: 100000,
        qualityImprovement: {
          errorReductionPercentage: 70,
          qualityImprovementScore: 9,
          customerSatisfactionImpact: "Dramatic improvement",
          employeeSatisfactionImpact: "Significant job enhancement"
        },
        implementationCost: 100000,
        paybackPeriod: 10,
        netROI: 55,
        assumptions: ["Aggressive adoption", "Full process optimization"]
      }
    },
    totalROIProjection: 35,
    recommendedScenario: "Expected"
  },
  implementationRoadmap: {
    phases: [{
      phase: "quick-wins",
      timeframe: "0-3 months",
      opportunities: [{
        processName: "Test Process",
        automationScore: "High",
        scoringFactors: {
          repetitiveness: 8,
          ruleBasedDecisions: 7,
          dataAvailability: 6,
          technicalFeasibility: 8,
          businessImpact: 9
        },
        recommendedTechnologies: [{
          technology: "RPA",
          description: "Robotic Process Automation",
          applicability: "Rule-based tasks",
          estimatedEffort: "2-3 months",
          vendors: ["UiPath"]
        }],
        estimatedEffort: "2-3 months",
        priority: 1,
        potentialImpact: "High efficiency gains"
      }],
      dependencies: ["System access", "Process documentation"],
      resources: ["RPA developer", "Process analyst"],
      milestones: ["Process mapping", "Bot development", "Testing"]
    }],
    riskAssessment: {
      technicalRisk: "Medium",
      operationalRisk: "Low",
      changeManagementRisk: "Medium",
      overallRisk: "Medium",
      mitigationStrategies: ["Phased rollout", "Training programs", "Change management"]
    },
    changeManagement: {
      trainingRequirements: ["RPA basics", "New process training"],
      communicationStrategy: ["Regular updates", "Success stories"],
      stakeholderEngagement: ["Executive sponsorship", "User feedback"],
      successFactors: ["User adoption", "Process compliance"]
    },
    successMetrics: {
      kpis: ["Processing time", "Error rate", "Cost per transaction"],
      measurementMethods: ["Time tracking", "Error logging", "Cost analysis"],
      targetValues: {"processing_time": "50% reduction", "error_rate": "30% reduction"},
      reviewFrequency: "Monthly"
    },
    vendorRecommendations: [{
      technology: "RPA",
      description: "Leading RPA platform",
      applicability: "Enterprise automation",
      estimatedEffort: "3-4 months",
      vendors: ["UiPath", "Automation Anywhere"]
    }]
  },
  executiveSummary: {
    totalOpportunities: 1,
    highPriorityCount: 1,
    estimatedAnnualSavings: 84000,
    recommendedStartingPoint: "Begin with high-impact RPA implementation",
    keyRecommendations: ["Implement RPA for repetitive tasks", "Focus on quick wins"],
    nextSteps: ["Conduct detailed process analysis", "Select RPA vendor", "Begin pilot implementation"]
  }
};

jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn().mockImplementation(async () => ({
        response: {
          text: () => JSON.stringify(mockAnalysisResponse)
        }
      }))
    })
  }))
}));

describe('AI Analysis Service', () => {
  let aiAnalysisService: AIAnalysisService;

  beforeEach(() => {
    // Set up environment variable for testing
    process.env.GEMINI_API_KEY = 'test-api-key';
    aiAnalysisService = new AIAnalysisService();
  });

  describe('Property 2: AI analysis completeness', () => {
    it('should generate complete analysis with all required components for any valid process data', async () => {
      // Feature: ai-automation-opportunity-finder, Property 2: AI analysis completeness
      // Validates: Requirements 2.2, 2.3, 2.4

      await fc.assert(
        fc.asyncProperty(
          automationOpportunityFormArbitrary,
          async (formData: AutomationOpportunityForm) => {
            // When process data is submitted
            const result: AutomationAnalysisResult = await aiAnalysisService.analyzeAutomationOpportunities(formData);

            // Then the AI analysis should generate automation scores, technology recommendations, and prioritization rankings with all required components
            
            // Verify process inventory exists and has content
            expect(result.processInventory).toBeDefined();
            expect(Array.isArray(result.processInventory)).toBe(true);
            expect(result.processInventory.length).toBeGreaterThan(0);

            // Verify automation opportunities exist and have automation scores
            expect(result.automationOpportunities).toBeDefined();
            expect(Array.isArray(result.automationOpportunities)).toBe(true);
            expect(result.automationOpportunities.length).toBeGreaterThan(0);
            
            // Verify each automation opportunity has required components
            result.automationOpportunities.forEach(opportunity => {
              expect(opportunity.processName).toBeDefined();
              expect(typeof opportunity.processName).toBe('string');
              expect(opportunity.processName.length).toBeGreaterThan(0);
              
              // Verify automation score is valid
              expect(opportunity.automationScore).toMatch(/^(High|Medium|Low)$/);
              
              // Verify scoring factors are present and valid
              expect(opportunity.scoringFactors).toBeDefined();
              expect(opportunity.scoringFactors.repetitiveness).toBeGreaterThanOrEqual(0);
              expect(opportunity.scoringFactors.repetitiveness).toBeLessThanOrEqual(10);
              
              // Verify technology recommendations exist
              expect(opportunity.recommendedTechnologies).toBeDefined();
              expect(Array.isArray(opportunity.recommendedTechnologies)).toBe(true);
              expect(opportunity.recommendedTechnologies.length).toBeGreaterThan(0);
            });

            // Verify ROI analysis has all three scenarios
            expect(result.roiAnalysis).toBeDefined();
            expect(result.roiAnalysis.scenarios).toBeDefined();
            expect(result.roiAnalysis.scenarios.conservative).toBeDefined();
            expect(result.roiAnalysis.scenarios.expected).toBeDefined();
            expect(result.roiAnalysis.scenarios.aggressive).toBeDefined();

            // Verify implementation roadmap exists with phases
            expect(result.implementationRoadmap).toBeDefined();
            expect(result.implementationRoadmap.phases).toBeDefined();
            expect(Array.isArray(result.implementationRoadmap.phases)).toBe(true);
            expect(result.implementationRoadmap.phases.length).toBeGreaterThan(0);

            // Verify executive summary exists with key components
            expect(result.executiveSummary).toBeDefined();
            expect(result.executiveSummary.totalOpportunities).toBeGreaterThanOrEqual(0);
            expect(result.executiveSummary.keyRecommendations).toBeDefined();
            expect(Array.isArray(result.executiveSummary.keyRecommendations)).toBe(true);

            // Verify metadata
            expect(result.id).toBeDefined();
            expect(typeof result.id).toBe('string');
            expect(result.id.length).toBeGreaterThan(0);
            expect(result.status).toBe('completed');

            // Verify analysis completeness using the service method
            const isComplete = aiAnalysisService.validateAnalysisCompleteness(result);
            expect(isComplete).toBe(true);
          }
        ),
        { numRuns: 100 } // Run 100 iterations as specified in requirements
      );
    }, 30000); // 30 second timeout for property-based test
  });
});