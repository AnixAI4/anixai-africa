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
  });
});