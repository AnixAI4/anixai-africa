// Basic test to verify TypeScript interfaces and testing setup
import * as fc from 'fast-check';
import {
  AutomationOpportunityForm,
  AutomationScore,
  ProcessVolumes,
  PeopleInvolved,
  BudgetRange,
  AutomationRole,
  AutomationIndustry,
} from '../automation-opportunity';

describe('Automation Opportunity Types', () => {
  describe('Type definitions', () => {
    it('should have correct AutomationScore values', () => {
      const validScores: AutomationScore[] = ['High', 'Medium', 'Low'];
      expect(validScores).toHaveLength(3);
      expect(validScores).toContain('High');
      expect(validScores).toContain('Medium');
      expect(validScores).toContain('Low');
    });

    it('should have correct AutomationRole values', () => {
      const validRoles: AutomationRole[] = [
        'CXO',
        'CTO_CIO',
        'DIRECTOR',
        'HEAD_OF_AI_DIGITAL',
        'ENTERPRISE_ARCHITECT',
        'PROCESS_OWNER',
        'BUSINESS_ANALYST',
        'OTHER'
      ];
      expect(validRoles).toHaveLength(8);
    });

    it('should have correct AutomationIndustry values', () => {
      const validIndustries: AutomationIndustry[] = [
        'TELECOM',
        'BFSI',
        'MANUFACTURING',
        'EDUCATION',
        'GOVERNMENT',
        'HEALTHCARE',
        'LOGISTICS',
        'TECHNOLOGY',
        'OTHER'
      ];
      expect(validIndustries).toHaveLength(9);
    });
  });

  describe('Interface structure validation', () => {
    it('should validate ProcessVolumes interface structure', () => {
      const processVolumes: ProcessVolumes = {
        frequency: 'daily',
        volume: 100,
        unit: 'transactions'
      };

      expect(processVolumes).toHaveProperty('frequency');
      expect(processVolumes).toHaveProperty('volume');
      expect(processVolumes).toHaveProperty('unit');
      expect(['daily', 'weekly', 'monthly']).toContain(processVolumes.frequency);
    });

    it('should validate PeopleInvolved interface structure', () => {
      const peopleInvolved: PeopleInvolved = {
        l1Agents: 5,
        l2Agents: 2,
        avgTimePerCase: 30,
        timeUnit: 'minutes',
        escalationRate: 10
      };

      expect(peopleInvolved).toHaveProperty('avgTimePerCase');
      expect(peopleInvolved).toHaveProperty('timeUnit');
      expect(['minutes', 'hours']).toContain(peopleInvolved.timeUnit);
    });

    it('should validate BudgetRange interface structure', () => {
      const budgetRange: BudgetRange = {
        min: 10000,
        max: 50000,
        currency: 'USD'
      };

      expect(budgetRange).toHaveProperty('min');
      expect(budgetRange).toHaveProperty('max');
      expect(budgetRange).toHaveProperty('currency');
      expect(typeof budgetRange.min).toBe('number');
      expect(typeof budgetRange.max).toBe('number');
    });
  });

  describe('Property-based testing setup verification', () => {
    it('should generate valid ProcessVolumes with fast-check', () => {
      // Feature: ai-automation-opportunity-finder, Property Setup: Fast-check integration test
      fc.assert(
        fc.property(
          fc.constantFrom('daily', 'weekly', 'monthly'),
          fc.integer({ min: 1, max: 10000 }),
          fc.string({ minLength: 1, maxLength: 50 }),
          (frequency, volume, unit) => {
            const processVolumes: ProcessVolumes = {
              frequency: frequency as 'daily' | 'weekly' | 'monthly',
              volume,
              unit
            };

            // Verify the generated object has all required properties
            expect(processVolumes).toHaveProperty('frequency');
            expect(processVolumes).toHaveProperty('volume');
            expect(processVolumes).toHaveProperty('unit');
            expect(processVolumes.volume).toBeGreaterThan(0);
            expect(processVolumes.unit.length).toBeGreaterThan(0);
            
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should generate valid PeopleInvolved with fast-check', () => {
      // Feature: ai-automation-opportunity-finder, Property Setup: Fast-check PeopleInvolved generation
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),
          fc.constantFrom('minutes', 'hours'),
          (avgTimePerCase, timeUnit) => {
            const peopleInvolved: PeopleInvolved = {
              avgTimePerCase,
              timeUnit: timeUnit as 'minutes' | 'hours'
            };

            // Verify the generated object has required properties
            expect(peopleInvolved).toHaveProperty('avgTimePerCase');
            expect(peopleInvolved).toHaveProperty('timeUnit');
            expect(peopleInvolved.avgTimePerCase).toBeGreaterThan(0);
            expect(['minutes', 'hours']).toContain(peopleInvolved.timeUnit);
            
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});