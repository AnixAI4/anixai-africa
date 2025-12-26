/**
 * Unit tests for AI Analysis Service
 * Feature: ai-automation-opportunity-finder
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import AIAnalysisService from '../ai-analysis';
import {
  AutomationOpportunityForm,
} from '@/types/automation-opportunity';

describe('AI Analysis Service - Unit Tests', () => {
  let aiAnalysisService: AIAnalysisService;

  beforeEach(() => {
    // Set up environment variable for testing
    process.env.GEMINI_API_KEY = 'test-api-key';
    aiAnalysisService = new AIAnalysisService();
  });

  describe('Service Initialization', () => {
    it('should initialize correctly with valid API key', () => {
      expect(aiAnalysisService).toBeDefined();
    });

    it('should throw error when API key is missing', () => {
      delete process.env.GEMINI_API_KEY;
      expect(() => new AIAnalysisService()).toThrow('GEMINI_API_KEY environment variable is required');
    });
  });

  describe('Error Handling Methods', () => {
    it('should identify retryable errors correctly', () => {
      const retryableErrors = [
        new Error('Request timed out'),
        new Error('Network connection failed'),
        new Error('Rate limit exceeded'),
        new Error('Service unavailable (503)'),
        new Error('Internal server error (502)'),
      ];

      retryableErrors.forEach(error => {
        // Access private method for testing
        const isRetryable = (aiAnalysisService as any).isRetryableError(error);
        expect(isRetryable).toBe(true);
      });
    });

    it('should identify non-retryable errors correctly', () => {
      const nonRetryableErrors = [
        new Error('Invalid API key'),
        new Error('Authentication failed'),
        new Error('Bad request (400)'),
        new Error('Unauthorized (401)'),
        new Error('Forbidden (403)'),
      ];

      nonRetryableErrors.forEach(error => {
        // Access private method for testing
        const isRetryable = (aiAnalysisService as any).isRetryableError(error);
        expect(isRetryable).toBe(false);
      });
    });

    it('should calculate exponential backoff delay correctly', () => {
      // Access private method for testing
      const calculateDelay = (aiAnalysisService as any).calculateBackoffDelay.bind(aiAnalysisService);
      
      const delay1 = calculateDelay(1);
      const delay2 = calculateDelay(2);
      const delay3 = calculateDelay(3);

      // First attempt should be around base delay (1000ms) + jitter
      expect(delay1).toBeGreaterThanOrEqual(1000);
      expect(delay1).toBeLessThanOrEqual(3000);

      // Second attempt should be around 2x base delay + jitter
      expect(delay2).toBeGreaterThanOrEqual(2000);
      expect(delay2).toBeLessThanOrEqual(5000);

      // Third attempt should be around 4x base delay + jitter
      expect(delay3).toBeGreaterThanOrEqual(4000);
      expect(delay3).toBeLessThanOrEqual(10000);

      // All delays should be capped at 30 seconds
      const largeDelay = calculateDelay(10);
      expect(largeDelay).toBeLessThanOrEqual(30000);
    });

    it('should create meaningful error messages', () => {
      // Access private method for testing
      const createMessage = (aiAnalysisService as any).createMeaningfulErrorMessage.bind(aiAnalysisService);

      const timeoutError = new Error('timeout occurred');
      const timeoutMessage = createMessage(timeoutError);
      expect(timeoutMessage).toMatch(/taking longer than expected/);

      const rateLimitError = new Error('Rate limit exceeded');
      const rateLimitMessage = createMessage(rateLimitError);
      expect(rateLimitMessage).toMatch(/currently busy/);

      const networkError = new Error('Network connection failed');
      const networkMessage = createMessage(networkError);
      expect(networkMessage).toMatch(/Network connection issue/);

      const authError = new Error('Invalid API key');
      const authMessage = createMessage(authError);
      expect(authMessage).toMatch(/authentication failed/);

      // Test generic fallback
      const unknownError = new Error('Some unknown error');
      const unknownMessage = createMessage(unknownError);
      expect(unknownMessage).toContain('Some unknown error');
    });
  });

  describe('Response Parsing', () => {
    it('should handle valid JSON response correctly', () => {
      const mockFormData: AutomationOpportunityForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Customer request',
        endOutcome: 'Request processed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Time consuming'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      const validResponse = JSON.stringify({
        processInventory: [{
          processName: "Test Process",
          currentState: "Manual process",
          painPoints: ["Time consuming"],
          volumeMetrics: { frequency: "daily", volume: 100, unit: "requests" },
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
      });

      // Access private method for testing
      const parseResponse = (aiAnalysisService as any).parseAnalysisResponse.bind(aiAnalysisService);
      const result = parseResponse(validResponse, mockFormData);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.status).toBe('completed');
      expect(result.processInventory).toBeDefined();
      expect(result.processInventory.length).toBeGreaterThan(0);
      expect(result.automationOpportunities).toBeDefined();
      expect(result.automationOpportunities.length).toBeGreaterThan(0);
    });

    it('should handle invalid JSON response gracefully', () => {
      const mockFormData: AutomationOpportunityForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Customer request',
        endOutcome: 'Request processed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Time consuming'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      const invalidResponse = "This is not valid JSON";

      // Access private method for testing
      const parseResponse = (aiAnalysisService as any).parseAnalysisResponse.bind(aiAnalysisService);
      const result = parseResponse(invalidResponse, mockFormData);

      // Should return fallback result instead of throwing
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.status).toBe('completed');
      expect(result.processInventory).toBeDefined();
      expect(result.processInventory.length).toBeGreaterThan(0);
      expect(result.processInventory[0].processName).toBe('Test Process');
    });

    it('should handle empty response gracefully', () => {
      const mockFormData: AutomationOpportunityForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Customer request',
        endOutcome: 'Request processed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Time consuming'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      const emptyResponse = "";

      // Access private method for testing
      const parseResponse = (aiAnalysisService as any).parseAnalysisResponse.bind(aiAnalysisService);
      const result = parseResponse(emptyResponse, mockFormData);

      // Should return fallback result
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.status).toBe('completed');
      expect(result.processInventory).toBeDefined();
      expect(result.processInventory.length).toBeGreaterThan(0);
    });

    it('should attempt to fix common JSON issues', () => {
      const mockFormData: AutomationOpportunityForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Customer request',
        endOutcome: 'Request processed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Time consuming'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      // Test JSON with trailing comma
      const jsonWithTrailingComma = '{"processInventory": [], "automationOpportunities": [],}';

      // Access private method for testing
      const attemptFix = (aiAnalysisService as any).attemptJsonFix.bind(aiAnalysisService);
      const fixedJson = attemptFix(jsonWithTrailingComma);

      expect(fixedJson).not.toContain(',}');
      expect(() => JSON.parse(fixedJson)).not.toThrow();
    });
  });

  describe('Prompt Construction', () => {
    it('should construct analysis prompt with all form data', () => {
      const mockFormData: AutomationOpportunityForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Customer request',
        endOutcome: 'Request processed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Time consuming', 'Error prone'],
        systemsUsed: ['CRM', 'Email'],
        errorReworkPercentage: 15,
        constraints: ['Budget limitations'],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      // Access private method for testing
      const constructPrompt = (aiAnalysisService as any).constructAnalysisPrompt.bind(aiAnalysisService);
      const prompt = constructPrompt(mockFormData);

      // Verify prompt contains key information
      expect(prompt).toContain('Test Process');
      expect(prompt).toContain('John Doe');
      expect(prompt).toContain('TECHNOLOGY');
      expect(prompt).toContain('Test Company');
      expect(prompt).toContain('Customer request');
      expect(prompt).toContain('Request processed');
      expect(prompt).toContain('Step 1');
      expect(prompt).toContain('daily');
      expect(prompt).toContain('100');
      expect(prompt).toContain('30');
      expect(prompt).toContain('minutes');
      expect(prompt).toContain('Time consuming');
      expect(prompt).toContain('Error prone');
      expect(prompt).toContain('CRM');
      expect(prompt).toContain('Email');
      expect(prompt).toContain('15');
      expect(prompt).toContain('Budget limitations');
      expect(prompt).toContain('USD');
      expect(prompt).toContain('10000');
      expect(prompt).toContain('50000');

      // Verify prompt contains analysis requirements
      expect(prompt).toContain('JSON format');
      expect(prompt).toContain('processInventory');
      expect(prompt).toContain('automationOpportunities');
      expect(prompt).toContain('roiAnalysis');
      expect(prompt).toContain('implementationRoadmap');
      expect(prompt).toContain('executiveSummary');
    });
  });

  describe('Analysis Completeness Validation', () => {
    it('should validate complete analysis result as complete', () => {
      const completeResult = {
        id: 'test-id',
        processInventory: [{
          processName: "Test Process",
          currentState: "Manual process",
          painPoints: ["Time consuming"],
          volumeMetrics: { frequency: "daily", volume: 100, unit: "requests" },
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
        },
        generatedAt: new Date().toISOString(),
        status: 'completed' as const
      };

      const isComplete = aiAnalysisService.validateAnalysisCompleteness(completeResult);
      expect(isComplete).toBe(true);
    });

    it('should validate incomplete analysis result as incomplete', () => {
      const incompleteResult = {
        id: 'test-id',
        processInventory: [], // Empty array
        automationOpportunities: [],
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
        },
        generatedAt: new Date().toISOString(),
        status: 'completed' as const
      };

      const isComplete = aiAnalysisService.validateAnalysisCompleteness(incompleteResult);
      expect(isComplete).toBe(false);
    });
  });
});