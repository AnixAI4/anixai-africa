// Test utilities for automation opportunity finder property-based testing
import * as fc from 'fast-check';
import {
  AutomationOpportunityForm,
  ProcessVolumes,
  PeopleInvolved,
  BudgetRange,
  AutomationRole,
  AutomationIndustry,
  AutomationScore,
} from '@/types/automation-opportunity';

// Arbitraries for property-based testing
export const automationRoleArbitrary = fc.constantFrom(
  'CXO',
  'CTO_CIO',
  'DIRECTOR',
  'HEAD_OF_AI_DIGITAL',
  'ENTERPRISE_ARCHITECT',
  'PROCESS_OWNER',
  'BUSINESS_ANALYST',
  'OTHER'
) as fc.Arbitrary<AutomationRole>;

export const automationIndustryArbitrary = fc.constantFrom(
  'TELECOM',
  'BFSI',
  'MANUFACTURING',
  'EDUCATION',
  'GOVERNMENT',
  'HEALTHCARE',
  'LOGISTICS',
  'TECHNOLOGY',
  'OTHER'
) as fc.Arbitrary<AutomationIndustry>;

export const automationScoreArbitrary = fc.constantFrom(
  'High',
  'Medium',
  'Low'
) as fc.Arbitrary<AutomationScore>;

export const processVolumesArbitrary: fc.Arbitrary<ProcessVolumes> = fc.record({
  frequency: fc.constantFrom('daily', 'weekly', 'monthly'),
  volume: fc.integer({ min: 1, max: 10000 }),
  unit: fc.string({ minLength: 1, maxLength: 50 }),
});

export const peopleInvolvedArbitrary: fc.Arbitrary<PeopleInvolved> = fc.record({
  l1Agents: fc.option(fc.integer({ min: 1, max: 100 })),
  l2Agents: fc.option(fc.integer({ min: 1, max: 50 })),
  avgTimePerCase: fc.integer({ min: 1, max: 480 }), // up to 8 hours
  timeUnit: fc.constantFrom('minutes', 'hours'),
  escalationRate: fc.option(fc.integer({ min: 0, max: 100 })),
});

export const budgetRangeArbitrary: fc.Arbitrary<BudgetRange> = fc.record({
  min: fc.integer({ min: 1000, max: 100000 }),
  max: fc.integer({ min: 10000, max: 1000000 }),
  currency: fc.constantFrom('USD', 'EUR', 'GBP', 'INR'),
}).filter(budget => budget.min < budget.max);

export const automationOpportunityFormArbitrary: fc.Arbitrary<AutomationOpportunityForm> = fc.record({
  // Contact Information
  firstName: fc.string({ minLength: 1, maxLength: 50 }),
  lastName: fc.string({ minLength: 1, maxLength: 50 }),
  email: fc.emailAddress(),
  company: fc.string({ minLength: 1, maxLength: 100 }),
  role: automationRoleArbitrary,
  industry: automationIndustryArbitrary,
  
  // Process Information
  processName: fc.string({ minLength: 1, maxLength: 100 }),
  processOwner: fc.string({ minLength: 1, maxLength: 100 }),
  trigger: fc.string({ minLength: 1, maxLength: 200 }),
  endOutcome: fc.string({ minLength: 1, maxLength: 200 }),
  steps: fc.array(fc.string({ minLength: 1, maxLength: 200 }), { minLength: 5, maxLength: 15 }),
  volumes: processVolumesArbitrary,
  peopleInvolved: peopleInvolvedArbitrary,
  painPoints: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { minLength: 1, maxLength: 10 }),
  systemsUsed: fc.array(fc.string({ minLength: 1, maxLength: 50 }), { minLength: 1, maxLength: 10 }),
  errorReworkPercentage: fc.option(fc.integer({ min: 0, max: 100 })),
  constraints: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { minLength: 0, maxLength: 5 }),
  budgetRange: budgetRangeArbitrary,
});

// Helper functions for testing
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidProcessSteps = (steps: string[]): boolean => {
  return steps.length >= 5 && steps.length <= 15 && steps.every(step => step.length > 0);
};

export const isValidBudgetRange = (budget: BudgetRange): boolean => {
  return budget.min > 0 && budget.max > budget.min;
};

export const isValidProcessVolumes = (volumes: ProcessVolumes): boolean => {
  return volumes.volume > 0 && 
         ['daily', 'weekly', 'monthly'].includes(volumes.frequency) &&
         volumes.unit.length > 0;
};

export const isValidPeopleInvolved = (people: PeopleInvolved): boolean => {
  return people.avgTimePerCase > 0 && 
         ['minutes', 'hours'].includes(people.timeUnit) &&
         (people.escalationRate === undefined || people.escalationRate === null || (people.escalationRate >= 0 && people.escalationRate <= 100));
};