// Property-based test for form validation completeness
import * as fc from 'fast-check';
import {
  AutomationOpportunityFormSchema,
  ProcessVolumesSchema,
  PeopleInvolvedSchema,
  BudgetRangeSchema,
} from '../automation-opportunity';

describe('Form Validation Property Tests', () => {
  describe('Property 1: Form validation completeness', () => {
    it('should accept valid complete form data', () => {
      // Feature: ai-automation-opportunity-finder, Property 1: Form validation completeness
      const validFormData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CXO' as const,
        industry: 'TECHNOLOGY' as const,
        processName: 'Test Process',
        processOwner: 'Process Owner',
        trigger: 'Process trigger',
        endOutcome: 'Process outcome',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily' as const,
          volume: 100,
          unit: 'transactions'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes' as const
        },
        painPoints: ['Pain point 1'],
        systemsUsed: ['System 1'],
        constraints: [],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(validFormData);
      expect(result.success).toBe(true);
    });

    it('should reject incomplete form data', () => {
      // Feature: ai-automation-opportunity-finder, Property 1: Form validation completeness - incomplete data rejection
      const incompleteData = {
        firstName: 'John',
        // Missing required fields
      };

      const result = AutomationOpportunityFormSchema.safeParse(incompleteData);
      expect(result.success).toBe(false);
      
      if (!result.success) {
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });

    it('should validate email format', () => {
      // Feature: ai-automation-opportunity-finder, Property 1: Form validation completeness - email validation
      const dataWithInvalidEmail = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        company: 'Test Company',
        role: 'CXO' as const,
        industry: 'TECHNOLOGY' as const,
        processName: 'Test Process',
        processOwner: 'Process Owner',
        trigger: 'Process trigger',
        endOutcome: 'Process outcome',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily' as const,
          volume: 100,
          unit: 'transactions'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes' as const
        },
        painPoints: ['Pain point 1'],
        systemsUsed: ['System 1'],
        constraints: [],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(dataWithInvalidEmail);
      expect(result.success).toBe(false);
    });

    it('should validate process steps count', () => {
      // Feature: ai-automation-opportunity-finder, Property 1: Form validation completeness - steps validation
      const dataWithTooFewSteps = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CXO' as const,
        industry: 'TECHNOLOGY' as const,
        processName: 'Test Process',
        processOwner: 'Process Owner',
        trigger: 'Process trigger',
        endOutcome: 'Process outcome',
        steps: ['Step 1', 'Step 2'], // Too few steps
        volumes: {
          frequency: 'daily' as const,
          volume: 100,
          unit: 'transactions'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes' as const
        },
        painPoints: ['Pain point 1'],
        systemsUsed: ['System 1'],
        constraints: [],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(dataWithTooFewSteps);
      expect(result.success).toBe(false);
    });

    it('should validate budget range constraints', () => {
      // Feature: ai-automation-opportunity-finder, Property 1: Form validation completeness - budget validation
      const dataWithInvalidBudget = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CXO' as const,
        industry: 'TECHNOLOGY' as const,
        processName: 'Test Process',
        processOwner: 'Process Owner',
        trigger: 'Process trigger',
        endOutcome: 'Process outcome',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily' as const,
          volume: 100,
          unit: 'transactions'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes' as const
        },
        painPoints: ['Pain point 1'],
        systemsUsed: ['System 1'],
        constraints: [],
        budgetRange: {
          min: 50000,
          max: 10000, // max < min
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(dataWithInvalidBudget);
      expect(result.success).toBe(false);
    });
  });

  describe('Property-based validation tests', () => {
    it('should validate ProcessVolumes with property testing', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('daily', 'weekly', 'monthly'),
          fc.integer({ min: 1, max: 10000 }),
          fc.string({ minLength: 1, maxLength: 50 }),
          (frequency, volume, unit) => {
            const volumes = { frequency, volume, unit };
            const result = ProcessVolumesSchema.safeParse(volumes);
            expect(result.success).toBe(true);
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate PeopleInvolved with property testing', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 480 }),
          fc.constantFrom('minutes', 'hours'),
          (avgTimePerCase, timeUnit) => {
            const people = { avgTimePerCase, timeUnit };
            const result = PeopleInvolvedSchema.safeParse(people);
            expect(result.success).toBe(true);
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate BudgetRange with property testing', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100000 }),
          fc.integer({ min: 0, max: 100000 }),
          fc.constantFrom('USD', 'EUR', 'GBP', 'INR'),
          (min, max, currency) => {
            // Ensure max >= min
            const actualMin = Math.min(min, max);
            const actualMax = Math.max(min, max);
            const budget = { min: actualMin, max: actualMax, currency };
            const result = BudgetRangeSchema.safeParse(budget);
            expect(result.success).toBe(true);
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});