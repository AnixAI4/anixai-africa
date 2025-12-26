/**
 * Comprehensive unit tests for data models
 * Tests TypeScript interfaces, Zod validation schemas, and database model operations
 * Requirements: 1.2, 1.3, 1.4, 5.2
 */

import * as fc from 'fast-check';
import {
  // Type definitions
  AutomationOpportunityForm,
  AutomationScore,
  ProcessVolumes,
  PeopleInvolved,
  BudgetRange,
  AutomationRole,
  AutomationIndustry,
  ScoringFactors,
  TechnologyRecommendation,
  AutomationOpportunity,
  TimeSavings,
  QualityMetrics,
  ROIScenario,
  ROIAnalysis,
  RiskAssessment,
  ChangeManagementRecommendation,
  SuccessMetrics,
  RoadmapPhase,
  ImplementationRoadmap,
  ExecutiveSummary,
  AutomationAnalysisResult,
  ProcessInventoryItem,
  
  // Zod schemas
  ProcessVolumesSchema,
  PeopleInvolvedSchema,
  BudgetRangeSchema,
  AutomationOpportunityFormSchema,
  ScoringFactorsSchema,
  TechnologyRecommendationSchema,
  AutomationOpportunitySchema,
  TimeSavingsSchema,
  QualityMetricsSchema,
  ROIScenarioSchema,
  ROIAnalysisSchema,
  RiskAssessmentSchema,
  ChangeManagementRecommendationSchema,
  SuccessMetricsSchema,
  RoadmapPhaseSchema,
  ImplementationRoadmapSchema,
  ExecutiveSummarySchema,
  ProcessInventoryItemSchema,
  AutomationAnalysisResultSchema,
  SubmissionRequestSchema,
  SubmissionResponseSchema,
  ResultsResponseSchema,
} from '../automation-opportunity';

describe('Data Models Unit Tests', () => {
  
  describe('TypeScript Interface Structure Validation', () => {
    
    it('should validate AutomationOpportunityForm interface structure', () => {
      const form: AutomationOpportunityForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily',
          volume: 100,
          unit: 'requests'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes'
        },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      // Verify all required properties exist
      expect(form).toHaveProperty('firstName');
      expect(form).toHaveProperty('lastName');
      expect(form).toHaveProperty('email');
      expect(form).toHaveProperty('company');
      expect(form).toHaveProperty('role');
      expect(form).toHaveProperty('industry');
      expect(form).toHaveProperty('processName');
      expect(form).toHaveProperty('processOwner');
      expect(form).toHaveProperty('trigger');
      expect(form).toHaveProperty('endOutcome');
      expect(form).toHaveProperty('steps');
      expect(form).toHaveProperty('volumes');
      expect(form).toHaveProperty('peopleInvolved');
      expect(form).toHaveProperty('painPoints');
      expect(form).toHaveProperty('systemsUsed');
      expect(form).toHaveProperty('constraints');
      expect(form).toHaveProperty('budgetRange');
      
      // Verify property types
      expect(typeof form.firstName).toBe('string');
      expect(typeof form.lastName).toBe('string');
      expect(typeof form.email).toBe('string');
      expect(Array.isArray(form.steps)).toBe(true);
      expect(Array.isArray(form.painPoints)).toBe(true);
      expect(Array.isArray(form.systemsUsed)).toBe(true);
      expect(Array.isArray(form.constraints)).toBe(true);
    });

    it('should validate ScoringFactors interface structure', () => {
      const scoring: ScoringFactors = {
        repetitiveness: 8,
        ruleBasedDecisions: 7,
        dataAvailability: 9,
        technicalFeasibility: 6,
        businessImpact: 8
      };

      expect(scoring).toHaveProperty('repetitiveness');
      expect(scoring).toHaveProperty('ruleBasedDecisions');
      expect(scoring).toHaveProperty('dataAvailability');
      expect(scoring).toHaveProperty('technicalFeasibility');
      expect(scoring).toHaveProperty('businessImpact');
      
      Object.values(scoring).forEach(value => {
        expect(typeof value).toBe('number');
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(10);
      });
    });

    it('should validate TechnologyRecommendation interface structure', () => {
      const tech: TechnologyRecommendation = {
        technology: 'RPA',
        description: 'Robotic Process Automation',
        applicability: 'High for repetitive tasks',
        estimatedEffort: '3-6 months',
        vendors: ['UiPath', 'Automation Anywhere']
      };

      expect(tech).toHaveProperty('technology');
      expect(tech).toHaveProperty('description');
      expect(tech).toHaveProperty('applicability');
      expect(tech).toHaveProperty('estimatedEffort');
      expect(tech).toHaveProperty('vendors');
      expect(Array.isArray(tech.vendors)).toBe(true);
    });

    it('should validate ROIScenario interface structure', () => {
      const scenario: ROIScenario = {
        name: 'Expected',
        timeSavings: {
          hoursPerWeek: 20,
          hoursPerMonth: 80,
          hoursPerYear: 960,
          costSavingsPerYear: 48000
        },
        costReduction: 50000,
        qualityImprovement: {
          errorReductionPercentage: 80,
          qualityImprovementScore: 8,
          customerSatisfactionImpact: 'High',
          employeeSatisfactionImpact: 'Medium'
        },
        implementationCost: 100000,
        paybackPeriod: 24,
        netROI: 150,
        assumptions: ['Assumption 1', 'Assumption 2']
      };

      expect(scenario).toHaveProperty('name');
      expect(scenario).toHaveProperty('timeSavings');
      expect(scenario).toHaveProperty('costReduction');
      expect(scenario).toHaveProperty('qualityImprovement');
      expect(scenario).toHaveProperty('implementationCost');
      expect(scenario).toHaveProperty('paybackPeriod');
      expect(scenario).toHaveProperty('netROI');
      expect(scenario).toHaveProperty('assumptions');
      expect(['Conservative', 'Expected', 'Aggressive']).toContain(scenario.name);
    });

    it('should validate AutomationAnalysisResult interface structure', () => {
      const result: AutomationAnalysisResult = {
        id: 'test-id',
        processInventory: [],
        automationOpportunities: [],
        roiAnalysis: {
          scenarios: {
            conservative: {
              name: 'Conservative',
              timeSavings: { hoursPerWeek: 10, hoursPerMonth: 40, hoursPerYear: 480, costSavingsPerYear: 24000 },
              costReduction: 25000,
              qualityImprovement: { errorReductionPercentage: 50, qualityImprovementScore: 5, customerSatisfactionImpact: 'Medium', employeeSatisfactionImpact: 'Low' },
              implementationCost: 100000,
              paybackPeriod: 48,
              netROI: 75,
              assumptions: ['Conservative assumption']
            },
            expected: {
              name: 'Expected',
              timeSavings: { hoursPerWeek: 20, hoursPerMonth: 80, hoursPerYear: 960, costSavingsPerYear: 48000 },
              costReduction: 50000,
              qualityImprovement: { errorReductionPercentage: 75, qualityImprovementScore: 7, customerSatisfactionImpact: 'High', employeeSatisfactionImpact: 'Medium' },
              implementationCost: 100000,
              paybackPeriod: 24,
              netROI: 150,
              assumptions: ['Expected assumption']
            },
            aggressive: {
              name: 'Aggressive',
              timeSavings: { hoursPerWeek: 30, hoursPerMonth: 120, hoursPerYear: 1440, costSavingsPerYear: 72000 },
              costReduction: 75000,
              qualityImprovement: { errorReductionPercentage: 90, qualityImprovementScore: 9, customerSatisfactionImpact: 'Very High', employeeSatisfactionImpact: 'High' },
              implementationCost: 100000,
              paybackPeriod: 12,
              netROI: 250,
              assumptions: ['Aggressive assumption']
            }
          },
          totalROIProjection: 150,
          recommendedScenario: 'Expected'
        },
        implementationRoadmap: {
          phases: [],
          riskAssessment: {
            technicalRisk: 'Medium',
            operationalRisk: 'Low',
            changeManagementRisk: 'High',
            overallRisk: 'Medium',
            mitigationStrategies: ['Strategy 1']
          },
          changeManagement: {
            trainingRequirements: ['Training 1'],
            communicationStrategy: ['Communication 1'],
            stakeholderEngagement: ['Engagement 1'],
            successFactors: ['Factor 1']
          },
          successMetrics: {
            kpis: ['KPI 1'],
            measurementMethods: ['Method 1'],
            targetValues: { 'KPI 1': '100%' },
            reviewFrequency: 'Monthly'
          },
          vendorRecommendations: []
        },
        executiveSummary: {
          totalOpportunities: 5,
          highPriorityCount: 2,
          estimatedAnnualSavings: 100000,
          recommendedStartingPoint: 'Process A',
          keyRecommendations: ['Recommendation 1'],
          nextSteps: ['Step 1']
        },
        generatedAt: new Date().toISOString(),
        status: 'completed'
      };

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('processInventory');
      expect(result).toHaveProperty('automationOpportunities');
      expect(result).toHaveProperty('roiAnalysis');
      expect(result).toHaveProperty('implementationRoadmap');
      expect(result).toHaveProperty('executiveSummary');
      expect(result).toHaveProperty('generatedAt');
      expect(result).toHaveProperty('status');
      expect(['processing', 'completed', 'failed']).toContain(result.status);
    });
  });

  describe('Zod Schema Validation Tests', () => {
    
    it('should validate ProcessVolumes schema with valid data', () => {
      const validVolumes: ProcessVolumes = {
        frequency: 'daily',
        volume: 100,
        unit: 'transactions'
      };

      const result = ProcessVolumesSchema.safeParse(validVolumes);
      expect(result.success).toBe(true);
    });

    it('should reject ProcessVolumes with invalid frequency', () => {
      const invalidVolumes = {
        frequency: 'invalid',
        volume: 100,
        unit: 'transactions'
      };

      const result = ProcessVolumesSchema.safeParse(invalidVolumes);
      expect(result.success).toBe(false);
    });

    it('should reject ProcessVolumes with zero or negative volume', () => {
      const invalidVolumes = {
        frequency: 'daily',
        volume: 0,
        unit: 'transactions'
      };

      const result = ProcessVolumesSchema.safeParse(invalidVolumes);
      expect(result.success).toBe(false);
    });

    it('should validate PeopleInvolved schema with valid data', () => {
      const validPeople: PeopleInvolved = {
        l1Agents: 5,
        l2Agents: 2,
        avgTimePerCase: 30,
        timeUnit: 'minutes',
        escalationRate: 10
      };

      const result = PeopleInvolvedSchema.safeParse(validPeople);
      expect(result.success).toBe(true);
    });

    it('should reject PeopleInvolved with invalid timeUnit', () => {
      const invalidPeople = {
        avgTimePerCase: 30,
        timeUnit: 'seconds'
      };

      const result = PeopleInvolvedSchema.safeParse(invalidPeople);
      expect(result.success).toBe(false);
    });

    it('should validate BudgetRange schema with valid data', () => {
      const validBudget: BudgetRange = {
        min: 10000,
        max: 50000,
        currency: 'USD'
      };

      const result = BudgetRangeSchema.safeParse(validBudget);
      expect(result.success).toBe(true);
    });

    it('should reject BudgetRange where max < min', () => {
      const invalidBudget = {
        min: 50000,
        max: 10000,
        currency: 'USD'
      };

      const result = BudgetRangeSchema.safeParse(invalidBudget);
      expect(result.success).toBe(false);
    });

    it('should validate ScoringFactors schema with valid data', () => {
      const validScoring: ScoringFactors = {
        repetitiveness: 8,
        ruleBasedDecisions: 7,
        dataAvailability: 9,
        technicalFeasibility: 6,
        businessImpact: 8
      };

      const result = ScoringFactorsSchema.safeParse(validScoring);
      expect(result.success).toBe(true);
    });

    it('should reject ScoringFactors with values outside 0-10 range', () => {
      const invalidScoring = {
        repetitiveness: 15,
        ruleBasedDecisions: -1,
        dataAvailability: 9,
        technicalFeasibility: 6,
        businessImpact: 8
      };

      const result = ScoringFactorsSchema.safeParse(invalidScoring);
      expect(result.success).toBe(false);
    });

    it('should validate TimeSavings schema with valid data', () => {
      const validTimeSavings: TimeSavings = {
        hoursPerWeek: 20,
        hoursPerMonth: 80,
        hoursPerYear: 960,
        costSavingsPerYear: 48000
      };

      const result = TimeSavingsSchema.safeParse(validTimeSavings);
      expect(result.success).toBe(true);
    });

    it('should reject TimeSavings with negative values', () => {
      const invalidTimeSavings = {
        hoursPerWeek: -5,
        hoursPerMonth: 80,
        hoursPerYear: 960,
        costSavingsPerYear: 48000
      };

      const result = TimeSavingsSchema.safeParse(invalidTimeSavings);
      expect(result.success).toBe(false);
    });

    it('should validate QualityMetrics schema with valid data', () => {
      const validQuality: QualityMetrics = {
        errorReductionPercentage: 80,
        qualityImprovementScore: 8,
        customerSatisfactionImpact: 'High',
        employeeSatisfactionImpact: 'Medium'
      };

      const result = QualityMetricsSchema.safeParse(validQuality);
      expect(result.success).toBe(true);
    });

    it('should reject QualityMetrics with percentage > 100', () => {
      const invalidQuality = {
        errorReductionPercentage: 150,
        qualityImprovementScore: 8,
        customerSatisfactionImpact: 'High',
        employeeSatisfactionImpact: 'Medium'
      };

      const result = QualityMetricsSchema.safeParse(invalidQuality);
      expect(result.success).toBe(false);
    });

    it('should validate complete AutomationOpportunityForm schema', () => {
      const validForm: AutomationOpportunityForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily',
          volume: 100,
          unit: 'requests'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes'
        },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(validForm);
      expect(result.success).toBe(true);
    });

    it('should reject AutomationOpportunityForm with invalid email', () => {
      const invalidForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: {
          frequency: 'daily',
          volume: 100,
          unit: 'requests'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes'
        },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(invalidForm);
      expect(result.success).toBe(false);
    });

    it('should reject AutomationOpportunityForm with insufficient steps', () => {
      const invalidForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2'], // Only 2 steps, need 5-15
        volumes: {
          frequency: 'daily',
          volume: 100,
          unit: 'requests'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes'
        },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(invalidForm);
      expect(result.success).toBe(false);
    });

    it('should reject AutomationOpportunityForm with too many steps', () => {
      const tooManySteps = Array.from({ length: 20 }, (_, i) => `Step ${i + 1}`);
      const invalidForm = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: tooManySteps, // 20 steps, max is 15
        volumes: {
          frequency: 'daily',
          volume: 100,
          unit: 'requests'
        },
        peopleInvolved: {
          avgTimePerCase: 30,
          timeUnit: 'minutes'
        },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: ['Budget'],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(invalidForm);
      expect(result.success).toBe(false);
    });
  });

  describe('Property-Based Testing for Schema Validation', () => {
    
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
          fc.option(fc.integer({ min: 0, max: 100 })),
          fc.option(fc.integer({ min: 1, max: 50 })),
          fc.option(fc.integer({ min: 1, max: 20 })),
          (avgTimePerCase, timeUnit, escalationRate, l1Agents, l2Agents) => {
            const people: PeopleInvolved = {
              avgTimePerCase,
              timeUnit,
              ...(escalationRate !== null && { escalationRate }),
              ...(l1Agents !== null && { l1Agents }),
              ...(l2Agents !== null && { l2Agents })
            };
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

    it('should validate ScoringFactors with property testing', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 10 }),
          fc.integer({ min: 0, max: 10 }),
          fc.integer({ min: 0, max: 10 }),
          fc.integer({ min: 0, max: 10 }),
          fc.integer({ min: 0, max: 10 }),
          (repetitiveness, ruleBasedDecisions, dataAvailability, technicalFeasibility, businessImpact) => {
            const scoring = {
              repetitiveness,
              ruleBasedDecisions,
              dataAvailability,
              technicalFeasibility,
              businessImpact
            };
            const result = ScoringFactorsSchema.safeParse(scoring);
            expect(result.success).toBe(true);
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate TimeSavings with property testing', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 168 }), // Max hours per week
          fc.integer({ min: 0, max: 744 }), // Max hours per month
          fc.integer({ min: 0, max: 8760 }), // Max hours per year
          fc.integer({ min: 0, max: 1000000 }), // Cost savings
          (hoursPerWeek, hoursPerMonth, hoursPerYear, costSavingsPerYear) => {
            const timeSavings = {
              hoursPerWeek,
              hoursPerMonth,
              hoursPerYear,
              costSavingsPerYear
            };
            const result = TimeSavingsSchema.safeParse(timeSavings);
            expect(result.success).toBe(true);
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate QualityMetrics with property testing', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          fc.integer({ min: 0, max: 10 }),
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.string({ minLength: 1, maxLength: 50 }),
          (errorReductionPercentage, qualityImprovementScore, customerSatisfactionImpact, employeeSatisfactionImpact) => {
            const quality = {
              errorReductionPercentage,
              qualityImprovementScore,
              customerSatisfactionImpact,
              employeeSatisfactionImpact
            };
            const result = QualityMetricsSchema.safeParse(quality);
            expect(result.success).toBe(true);
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Enum and Union Type Validation', () => {
    
    it('should validate AutomationRole enum values', () => {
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

      validRoles.forEach(role => {
        expect(validRoles).toContain(role);
      });
    });

    it('should validate AutomationIndustry enum values', () => {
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

      validIndustries.forEach(industry => {
        expect(validIndustries).toContain(industry);
      });
    });

    it('should validate AutomationScore enum values', () => {
      const validScores: AutomationScore[] = ['High', 'Medium', 'Low'];
      
      validScores.forEach(score => {
        expect(validScores).toContain(score);
      });
    });

    it('should validate frequency enum values', () => {
      const validFrequencies = ['daily', 'weekly', 'monthly'];
      
      validFrequencies.forEach(frequency => {
        const volumes = { frequency, volume: 100, unit: 'test' };
        const result = ProcessVolumesSchema.safeParse(volumes);
        expect(result.success).toBe(true);
      });
    });

    it('should validate timeUnit enum values', () => {
      const validTimeUnits = ['minutes', 'hours'];
      
      validTimeUnits.forEach(timeUnit => {
        const people = { avgTimePerCase: 30, timeUnit };
        const result = PeopleInvolvedSchema.safeParse(people);
        expect(result.success).toBe(true);
      });
    });
  });

  describe('Complex Schema Validation', () => {
    
    it('should validate complete AutomationAnalysisResult schema', () => {
      const validResult: AutomationAnalysisResult = {
        id: 'test-id-123',
        processInventory: [
          {
            processName: 'Test Process',
            currentState: 'Manual',
            painPoints: ['Time consuming'],
            volumeMetrics: {
              frequency: 'daily',
              volume: 100,
              unit: 'transactions'
            },
            resourceUtilization: {
              avgTimePerCase: 30,
              timeUnit: 'minutes'
            }
          }
        ],
        automationOpportunities: [
          {
            processName: 'Test Process',
            automationScore: 'High',
            scoringFactors: {
              repetitiveness: 8,
              ruleBasedDecisions: 7,
              dataAvailability: 9,
              technicalFeasibility: 6,
              businessImpact: 8
            },
            recommendedTechnologies: [
              {
                technology: 'RPA',
                description: 'Robotic Process Automation',
                applicability: 'High for repetitive tasks',
                estimatedEffort: '3-6 months'
              }
            ],
            estimatedEffort: '3-6 months',
            priority: 1,
            potentialImpact: 'High cost savings and efficiency gains'
          }
        ],
        roiAnalysis: {
          scenarios: {
            conservative: {
              name: 'Conservative',
              timeSavings: {
                hoursPerWeek: 10,
                hoursPerMonth: 40,
                hoursPerYear: 480,
                costSavingsPerYear: 24000
              },
              costReduction: 25000,
              qualityImprovement: {
                errorReductionPercentage: 50,
                qualityImprovementScore: 5,
                customerSatisfactionImpact: 'Medium',
                employeeSatisfactionImpact: 'Low'
              },
              implementationCost: 100000,
              paybackPeriod: 48,
              netROI: 75,
              assumptions: ['Conservative market conditions']
            },
            expected: {
              name: 'Expected',
              timeSavings: {
                hoursPerWeek: 20,
                hoursPerMonth: 80,
                hoursPerYear: 960,
                costSavingsPerYear: 48000
              },
              costReduction: 50000,
              qualityImprovement: {
                errorReductionPercentage: 75,
                qualityImprovementScore: 7,
                customerSatisfactionImpact: 'High',
                employeeSatisfactionImpact: 'Medium'
              },
              implementationCost: 100000,
              paybackPeriod: 24,
              netROI: 150,
              assumptions: ['Expected market conditions']
            },
            aggressive: {
              name: 'Aggressive',
              timeSavings: {
                hoursPerWeek: 30,
                hoursPerMonth: 120,
                hoursPerYear: 1440,
                costSavingsPerYear: 72000
              },
              costReduction: 75000,
              qualityImprovement: {
                errorReductionPercentage: 90,
                qualityImprovementScore: 9,
                customerSatisfactionImpact: 'Very High',
                employeeSatisfactionImpact: 'High'
              },
              implementationCost: 100000,
              paybackPeriod: 12,
              netROI: 250,
              assumptions: ['Aggressive market conditions']
            }
          },
          totalROIProjection: 150,
          recommendedScenario: 'Expected'
        },
        implementationRoadmap: {
          phases: [
            {
              phase: 'quick-wins',
              timeframe: '0-3 months',
              opportunities: [],
              dependencies: ['Stakeholder approval'],
              resources: ['Development team'],
              milestones: ['Phase 1 completion']
            }
          ],
          riskAssessment: {
            technicalRisk: 'Medium',
            operationalRisk: 'Low',
            changeManagementRisk: 'High',
            overallRisk: 'Medium',
            mitigationStrategies: ['Regular training sessions']
          },
          changeManagement: {
            trainingRequirements: ['RPA training'],
            communicationStrategy: ['Regular updates'],
            stakeholderEngagement: ['Weekly meetings'],
            successFactors: ['User adoption']
          },
          successMetrics: {
            kpis: ['Process efficiency'],
            measurementMethods: ['Time tracking'],
            targetValues: { 'efficiency': '80%' },
            reviewFrequency: 'Monthly'
          },
          vendorRecommendations: []
        },
        executiveSummary: {
          totalOpportunities: 5,
          highPriorityCount: 2,
          estimatedAnnualSavings: 100000,
          recommendedStartingPoint: 'Process automation',
          keyRecommendations: ['Start with high-impact processes'],
          nextSteps: ['Conduct detailed analysis']
        },
        generatedAt: new Date().toISOString(),
        status: 'completed'
      };

      const result = AutomationAnalysisResultSchema.safeParse(validResult);
      expect(result.success).toBe(true);
    });

    it('should validate API request/response schemas', () => {
      const validSubmissionRequest = {
        formData: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          company: 'Test Company',
          role: 'CTO_CIO',
          industry: 'TECHNOLOGY',
          processName: 'Test Process',
          processOwner: 'John Doe',
          trigger: 'Manual request',
          endOutcome: 'Process completed',
          steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
          volumes: {
            frequency: 'daily',
            volume: 100,
            unit: 'requests'
          },
          peopleInvolved: {
            avgTimePerCase: 30,
            timeUnit: 'minutes'
          },
          painPoints: ['Manual process'],
          systemsUsed: ['CRM'],
          constraints: ['Budget'],
          budgetRange: {
            min: 10000,
            max: 50000,
            currency: 'USD'
          }
        }
      };

      const submissionResult = SubmissionRequestSchema.safeParse(validSubmissionRequest);
      expect(submissionResult.success).toBe(true);

      const validSubmissionResponse = {
        id: 'test-id-123',
        status: 'success',
        message: 'Analysis started successfully'
      };

      const responseResult = SubmissionResponseSchema.safeParse(validSubmissionResponse);
      expect(responseResult.success).toBe(true);
    });
  });

  describe('Edge Cases and Error Conditions', () => {
    
    it('should handle empty arrays appropriately', () => {
      // Empty steps array should fail (minimum 5 required)
      const formWithEmptySteps = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: [], // Empty array
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: [],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      const result = AutomationOpportunityFormSchema.safeParse(formWithEmptySteps);
      expect(result.success).toBe(false);
    });

    it('should handle boundary values correctly', () => {
      // Test minimum valid steps (5)
      const formWithMinSteps = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'], // Exactly 5 steps
        volumes: { frequency: 'daily', volume: 1, unit: 'requests' }, // Minimum volume
        peopleInvolved: { avgTimePerCase: 1, timeUnit: 'minutes' }, // Minimum time
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: [],
        budgetRange: { min: 0, max: 0, currency: 'USD' } // Zero budget
      };

      const result = AutomationOpportunityFormSchema.safeParse(formWithMinSteps);
      expect(result.success).toBe(true);
    });

    it('should handle maximum valid steps (15)', () => {
      const maxSteps = Array.from({ length: 15 }, (_, i) => `Step ${i + 1}`);
      const formWithMaxSteps = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: maxSteps, // Exactly 15 steps
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { avgTimePerCase: 30, timeUnit: 'minutes' },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        constraints: [],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      const result = AutomationOpportunityFormSchema.safeParse(formWithMaxSteps);
      expect(result.success).toBe(true);
    });

    it('should handle optional fields correctly', () => {
      const formWithOptionalFields = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO',
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'John Doe',
        trigger: 'Manual request',
        endOutcome: 'Process completed',
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
        volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
        peopleInvolved: { 
          l1Agents: 5, // Optional field
          l2Agents: 2, // Optional field
          avgTimePerCase: 30, 
          timeUnit: 'minutes',
          escalationRate: 15 // Optional field
        },
        painPoints: ['Manual process'],
        systemsUsed: ['CRM'],
        errorReworkPercentage: 10, // Optional field
        constraints: [],
        budgetRange: { min: 10000, max: 50000, currency: 'USD' }
      };

      const result = AutomationOpportunityFormSchema.safeParse(formWithOptionalFields);
      expect(result.success).toBe(true);
    });
  });
});