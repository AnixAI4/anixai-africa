// Tests for automation opportunity finder test utilities
import * as fc from 'fast-check';
import {
  automationOpportunityFormArbitrary,
  processVolumesArbitrary,
  peopleInvolvedArbitrary,
  budgetRangeArbitrary,
  isValidEmail,
  isValidProcessSteps,
  isValidBudgetRange,
  isValidProcessVolumes,
  isValidPeopleInvolved,
} from '../test-utils';

describe('Automation Opportunity Test Utils', () => {
  describe('Arbitraries generation', () => {
    it('should generate valid ProcessVolumes', () => {
      // Feature: ai-automation-opportunity-finder, Property Setup: ProcessVolumes generation validation
      fc.assert(
        fc.property(processVolumesArbitrary, (volumes) => {
          expect(isValidProcessVolumes(volumes)).toBe(true);
          expect(volumes.volume).toBeGreaterThan(0);
          expect(['daily', 'weekly', 'monthly']).toContain(volumes.frequency);
          expect(volumes.unit.length).toBeGreaterThan(0);
          return true;
        }),
        { numRuns: 100 }
      );
    });

    it('should generate valid PeopleInvolved', () => {
      // Feature: ai-automation-opportunity-finder, Property Setup: PeopleInvolved generation validation
      fc.assert(
        fc.property(peopleInvolvedArbitrary, (people) => {
          expect(isValidPeopleInvolved(people)).toBe(true);
          expect(people.avgTimePerCase).toBeGreaterThan(0);
          expect(['minutes', 'hours']).toContain(people.timeUnit);
          if (people.escalationRate !== undefined && people.escalationRate !== null) {
            expect(people.escalationRate).toBeGreaterThanOrEqual(0);
            expect(people.escalationRate).toBeLessThanOrEqual(100);
          }
          return true;
        }),
        { numRuns: 100 }
      );
    });

    it('should generate valid BudgetRange', () => {
      // Feature: ai-automation-opportunity-finder, Property Setup: BudgetRange generation validation
      fc.assert(
        fc.property(budgetRangeArbitrary, (budget) => {
          expect(isValidBudgetRange(budget)).toBe(true);
          expect(budget.min).toBeGreaterThan(0);
          expect(budget.max).toBeGreaterThan(budget.min);
          expect(['USD', 'EUR', 'GBP', 'INR']).toContain(budget.currency);
          return true;
        }),
        { numRuns: 100 }
      );
    });

    it('should generate valid AutomationOpportunityForm', () => {
      // Feature: ai-automation-opportunity-finder, Property Setup: Complete form generation validation
      fc.assert(
        fc.property(automationOpportunityFormArbitrary, (form) => {
          // Contact information validation
          expect(form.firstName.length).toBeGreaterThan(0);
          expect(form.lastName.length).toBeGreaterThan(0);
          expect(isValidEmail(form.email)).toBe(true);
          expect(form.company.length).toBeGreaterThan(0);
          
          // Process information validation
          expect(form.processName.length).toBeGreaterThan(0);
          expect(form.processOwner.length).toBeGreaterThan(0);
          expect(isValidProcessSteps(form.steps)).toBe(true);
          expect(isValidProcessVolumes(form.volumes)).toBe(true);
          expect(isValidPeopleInvolved(form.peopleInvolved)).toBe(true);
          expect(isValidBudgetRange(form.budgetRange)).toBe(true);
          
          // Array validations
          expect(form.painPoints.length).toBeGreaterThan(0);
          expect(form.systemsUsed.length).toBeGreaterThan(0);
          
          return true;
        }),
        { numRuns: 50 } // Reduced runs for complex object generation
      );
    });
  });

  describe('Validation helper functions', () => {
    it('should validate email addresses correctly', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@domain.com')).toBe(false);
    });

    it('should validate process steps correctly', () => {
      expect(isValidProcessSteps(['step1', 'step2', 'step3', 'step4', 'step5'])).toBe(true);
      expect(isValidProcessSteps(['step1', 'step2', 'step3', 'step4'])).toBe(false); // too few
      expect(isValidProcessSteps(new Array(16).fill('step'))).toBe(false); // too many
      expect(isValidProcessSteps(['step1', 'step2', 'step3', 'step4', ''])).toBe(false); // empty step
    });

    it('should validate budget range correctly', () => {
      expect(isValidBudgetRange({ min: 1000, max: 5000, currency: 'USD' })).toBe(true);
      expect(isValidBudgetRange({ min: 5000, max: 1000, currency: 'USD' })).toBe(false); // min > max
      expect(isValidBudgetRange({ min: 0, max: 1000, currency: 'USD' })).toBe(false); // min = 0
      expect(isValidBudgetRange({ min: -1000, max: 5000, currency: 'USD' })).toBe(false); // negative min
    });
  });
});