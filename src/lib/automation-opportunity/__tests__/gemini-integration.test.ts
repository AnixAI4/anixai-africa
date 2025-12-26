/**
 * Property-based tests for Gemini AI Integration Reliability
 * Feature: ai-automation-opportunity-finder
 */

import * as fc from 'fast-check';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import AIAnalysisService from '../ai-analysis';
import { automationOpportunityFormArbitrary } from '../test-utils';
import {
  AutomationOpportunityForm,
} from '@/types/automation-opportunity';

// Mock the Gemini AI with different failure scenarios
const createMockGemini = (shouldFail: boolean = false, failureType: string = 'timeout') => {
  return jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn().mockImplementation(async () => {
        if (shouldFail) {
          switch (failureType) {
            case 'timeout':
              throw new Error('Request timed out');
            case 'rate_limit':
              throw new Error('Rate limit exceeded');
            case 'network':
              throw new Error('Network connection failed');
            case 'service_unavailable':
              throw new Error('Service unavailable (503)');
            case 'invalid_response':
              return { response: { text: () => 'Invalid non-JSON response' } };
            default:
              throw new Error('Unknown error');
          }
        }
        
        // Return valid response
        return {
          response: {
            text: () => JSON.stringify({
              processInventory: [{
                processName: "Test Process",
                currentState: "Manual process",
                painPoints: ["Time consuming"],
                volumeMetrics: { frequency: "daily", volume: 100, unit: "transactions" },
                resourceUtilization: { l1Agents: 5, l2Agents: 2, avgTimePerCase: 30, timeUnit: "minutes", escalationRate: 10 }
              }],
              automationOpportunities: [{
                processName: "Test Process",
                automationScore: "High",
                scoringFactors: { repetitiveness: 8, ruleBasedDecisions: 7, dataAvailability: 6, technicalFeasibility: 8, businessImpact: 9 },
                recommendedTechnologies: [{ technology: "RPA", description: "Automation", applicability: "Suitable", estimatedEffort: "3 months", vendors: ["UiPath"] }],
                estimatedEffort: "3 months",
                priority: 1,
                potentialImpact: "High impact"
              }],
              roiAnalysis: {
                scenarios: {
                  conservative: { name: "Conservative", timeSavings: { hoursPerWeek: 20, hoursPerMonth: 80, hoursPerYear: 960, costSavingsPerYear: 48000 }, costReduction: 40000, qualityImprovement: { errorReductionPercentage: 30, qualityImprovementScore: 7, customerSatisfactionImpact: "Moderate", employeeSatisfactionImpact: "Reduced work" }, implementationCost: 100000, paybackPeriod: 24, netROI: 15, assumptions: ["Conservative"] },
                  expected: { name: "Expected", timeSavings: { hoursPerWeek: 35, hoursPerMonth: 140, hoursPerYear: 1680, costSavingsPerYear: 84000 }, costReduction: 70000, qualityImprovement: { errorReductionPercentage: 50, qualityImprovementScore: 8, customerSatisfactionImpact: "Significant", employeeSatisfactionImpact: "Higher satisfaction" }, implementationCost: 100000, paybackPeriod: 14, netROI: 35, assumptions: ["Expected"] },
                  aggressive: { name: "Aggressive", timeSavings: { hoursPerWeek: 50, hoursPerMonth: 200, hoursPerYear: 2400, costSavingsPerYear: 120000 }, costReduction: 100000, qualityImprovement: { errorReductionPercentage: 70, qualityImprovementScore: 9, customerSatisfactionImpact: "Dramatic", employeeSatisfactionImpact: "Significant enhancement" }, implementationCost: 100000, paybackPeriod: 10, netROI: 55, assumptions: ["Aggressive"] }
                },
                totalROIProjection: 35,
                recommendedScenario: "Expected"
              },
              implementationRoadmap: {
                phases: [{ phase: "quick-wins", timeframe: "0-3 months", opportunities: [], dependencies: [], resources: [], milestones: [] }],
                riskAssessment: { technicalRisk: "Medium", operationalRisk: "Low", changeManagementRisk: "Medium", overallRisk: "Medium", mitigationStrategies: ["Phased rollout"] },
                changeManagement: { trainingRequirements: [], communicationStrategy: [], stakeholderEngagement: [], successFactors: [] },
                successMetrics: { kpis: [], measurementMethods: [], targetValues: {}, reviewFrequency: "Monthly" },
                vendorRecommendations: []
              },
              executiveSummary: {
                totalOpportunities: 1,
                highPriorityCount: 1,
                estimatedAnnualSavings: 84000,
                recommendedStartingPoint: "Begin with RPA",
                keyRecommendations: ["Implement RPA"],
                nextSteps: ["Conduct analysis"]
              }
            })
          }
        };
      })
    })
  }));
};

jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: createMockGemini(false)
}));

describe('Gemini AI Integration Reliability', () => {
  let aiAnalysisService: AIAnalysisService;

  beforeEach(() => {
    // Set up environment variable for testing
    process.env.GEMINI_API_KEY = 'test-api-key';
    aiAnalysisService = new AIAnalysisService();
  });

  describe('Property 7: Gemini AI integration reliability', () => {
    it('should handle successful Gemini responses reliably for any valid process data', async () => {
      // Feature: ai-automation-opportunity-finder, Property 7: Gemini AI integration reliability
      // Validates: Requirements 2.1, 2.5

      await fc.assert(
        fc.asyncProperty(
          automationOpportunityFormArbitrary,
          async (formData: AutomationOpportunityForm) => {
            // When process data is submitted to Gemini
            const result = await aiAnalysisService.analyzeAutomationOpportunities(formData);

            // Then the system should successfully process information through Gemini with proper error handling
            expect(result).toBeDefined();
            expect(result.id).toBeDefined();
            expect(typeof result.id).toBe('string');
            expect(result.id.length).toBeGreaterThan(0);
            
            expect(result.status).toBe('completed');
            expect(result.generatedAt).toBeDefined();
            expect(typeof result.generatedAt).toBe('string');
            
            // Verify that all required sections are present (even if using defaults)
            expect(result.processInventory).toBeDefined();
            expect(Array.isArray(result.processInventory)).toBe(true);
            
            expect(result.automationOpportunities).toBeDefined();
            expect(Array.isArray(result.automationOpportunities)).toBe(true);
            
            expect(result.roiAnalysis).toBeDefined();
            expect(result.roiAnalysis.scenarios).toBeDefined();
            
            expect(result.implementationRoadmap).toBeDefined();
            expect(result.executiveSummary).toBeDefined();
            
            return true;
          }
        ),
        { numRuns: 50 } // Reduced runs for integration test
      );
    }, 30000);

    it('should provide meaningful error messages when Gemini fails', async () => {
      // Test different failure scenarios
      const failureScenarios = [
        { type: 'timeout', expectedMessage: /taking longer than expected/ },
        { type: 'rate_limit', expectedMessage: /currently busy/ },
        { type: 'network', expectedMessage: /network connection/ },
        { type: 'service_unavailable', expectedMessage: /temporarily unavailable/ }
      ];

      for (const scenario of failureScenarios) {
        // Mock Gemini to fail with specific error type
        const mockGemini = createMockGemini(true, scenario.type);
        jest.doMock('@google/generative-ai', () => ({
          GoogleGenerativeAI: mockGemini
        }));

        // Create new service instance with failing mock
        const failingService = new AIAnalysisService();
        
        const testFormData: AutomationOpportunityForm = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Test Company',
          role: 'CTO_CIO',
          industry: 'TECHNOLOGY',
          processName: 'Test Process',
          processOwner: 'Test Owner',
          trigger: 'Test trigger',
          endOutcome: 'Test outcome',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
          volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
          peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
          painPoints: ['Time consuming'],
          systemsUsed: ['CRM'],
          constraints: ['Budget'],
          budgetRange: { min: 10000, max: 50000, currency: 'USD' }
        };

        try {
          await failingService.analyzeAutomationOpportunities(testFormData);
          fail(`Expected error for scenario: ${scenario.type}`);
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
          expect(error.message).toMatch(scenario.expectedMessage);
        }
      }
    }, 30000);

    it('should handle invalid JSON responses gracefully', async () => {
      // Mock Gemini to return invalid JSON
      const mockGemini = createMockGemini(true, 'invalid_response');
      jest.doMock('@google/generative-ai', () => ({
        GoogleGenerativeAI: mockGemini
      }));

      const serviceWithInvalidResponse = new AIAnalysisService();
      
      const testFormData: AutomationOpportunityForm = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'Test Owner',
        trigger: 'Test trigger',
        endOutcome: 'Test outcome',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Time consuming'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      // Should not throw error but return fallback result
      const result = await serviceWithInvalidResponse.analyzeAutomationOpportunities(testFormData);
      
      expect(result).toBeDefined();
      expect(result.status).toBe('completed');
      expect(result.processInventory).toBeDefined();
      expect(result.processInventory.length).toBeGreaterThan(0);
      expect(result.automationOpportunities).toBeDefined();
      expect(result.automationOpportunities.length).toBeGreaterThan(0);
    }, 30000);
  });
});