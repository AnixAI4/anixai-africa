import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { 
  createAutomationAnalysis,
  getAutomationAnalysisById,
  updateAutomationAnalysisStatus,
  deleteAutomationAnalysis,
  getAutomationAnalysisStats
} from '../database';
import type { AutomationOpportunityForm } from '@/types/automation-opportunity';

// Mock form data for testing
const mockFormData: AutomationOpportunityForm = {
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
  steps: [
    'Step 1: Receive request',
    'Step 2: Validate data',
    'Step 3: Process request',
    'Step 4: Send response',
    'Step 5: Archive record'
  ],
  volumes: {
    frequency: 'daily',
    volume: 100,
    unit: 'requests'
  },
  peopleInvolved: {
    l1Agents: 2,
    l2Agents: 1,
    avgTimePerCase: 30,
    timeUnit: 'minutes',
    escalationRate: 10
  },
  painPoints: ['Manual process', 'Time consuming'],
  systemsUsed: ['CRM', 'Email'],
  errorReworkPercentage: 5,
  constraints: ['Budget limitations'],
  budgetRange: {
    min: 10000,
    max: 50000,
    currency: 'USD'
  }
};

const mockProcessData = {
  processName: mockFormData.processName,
  processOwner: mockFormData.processOwner,
  trigger: mockFormData.trigger,
  endOutcome: mockFormData.endOutcome,
  steps: mockFormData.steps,
  volumes: mockFormData.volumes,
  peopleInvolved: mockFormData.peopleInvolved,
  painPoints: mockFormData.painPoints,
  systemsUsed: mockFormData.systemsUsed,
  errorReworkPercentage: mockFormData.errorReworkPercentage,
  constraints: mockFormData.constraints,
  budgetRange: mockFormData.budgetRange
};

describe('Automation Analysis Database Operations', () => {
  let createdAnalysisId: string | null = null;

  afterEach(async () => {
    // Clean up created test data
    if (createdAnalysisId) {
      try {
        await deleteAutomationAnalysis(createdAnalysisId);
      } catch (error) {
        // Ignore cleanup errors
      }
      createdAnalysisId = null;
    }
  });

  it('should create a new automation analysis', async () => {
    const analysis = await createAutomationAnalysis(mockFormData, mockProcessData);
    createdAnalysisId = analysis.id;

    expect(analysis).toBeDefined();
    expect(analysis.id).toBeDefined();
    expect(analysis.firstName).toBe(mockFormData.firstName);
    expect(analysis.lastName).toBe(mockFormData.lastName);
    expect(analysis.email).toBe(mockFormData.email);
    expect(analysis.company).toBe(mockFormData.company);
    expect(analysis.role).toBe(mockFormData.role);
    expect(analysis.industry).toBe(mockFormData.industry);
    expect(analysis.status).toBe('processing');
    expect(analysis.processingStartedAt).toBeDefined();
    expect(analysis.processData).toEqual(mockProcessData);
  });

  it('should retrieve automation analysis by ID', async () => {
    // First create an analysis
    const createdAnalysis = await createAutomationAnalysis(mockFormData, mockProcessData);
    createdAnalysisId = createdAnalysis.id;

    // Then retrieve it
    const retrievedAnalysis = await getAutomationAnalysisById(createdAnalysis.id);

    expect(retrievedAnalysis).toBeDefined();
    expect(retrievedAnalysis?.id).toBe(createdAnalysis.id);
    expect(retrievedAnalysis?.email).toBe(mockFormData.email);
    expect(retrievedAnalysis?.status).toBe('processing');
  });

  it('should update automation analysis status', async () => {
    // First create an analysis
    const createdAnalysis = await createAutomationAnalysis(mockFormData, mockProcessData);
    createdAnalysisId = createdAnalysis.id;

    // Update status to completed
    const updatedAnalysis = await updateAutomationAnalysisStatus(createdAnalysis.id, 'completed');

    expect(updatedAnalysis.status).toBe('completed');
    expect(updatedAnalysis.processingCompletedAt).toBeDefined();
  });

  it('should get automation analysis statistics', async () => {
    const stats = await getAutomationAnalysisStats();

    expect(stats).toBeDefined();
    expect(typeof stats.total).toBe('number');
    expect(typeof stats.processing).toBe('number');
    expect(typeof stats.completed).toBe('number');
    expect(typeof stats.failed).toBe('number');
    expect(typeof stats.recentSubmissions).toBe('number');
    expect(stats.total).toBeGreaterThanOrEqual(0);
  });

  it('should return null for non-existent analysis ID', async () => {
    const nonExistentId = 'non-existent-id';
    const analysis = await getAutomationAnalysisById(nonExistentId);

    expect(analysis).toBeNull();
  });
});