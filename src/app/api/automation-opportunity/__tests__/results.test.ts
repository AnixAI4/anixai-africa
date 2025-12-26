import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { NextRequest } from 'next/server';
import { GET } from '../results/[id]/route';
import { prisma } from '@/lib/prisma';

// Mock the prisma client
jest.mock('@/lib/prisma', () => ({
  prisma: {
    automationAnalysis: {
      findUnique: jest.fn(),
    },
  },
}));

describe('GET /api/automation-opportunity/results/[id]', () => {
  const mockPrismaFindUnique = prisma.automationAnalysis.findUnique as jest.MockedFunction<any>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return completed analysis results', async () => {
    const mockAnalysisResults = {
      id: 'test-analysis-id',
      processInventory: [{
        processName: 'Test Process',
        currentState: 'Manual process',
        painPoints: ['Time consuming'],
        volumeMetrics: { frequency: 'daily', volume: 100, unit: 'requests' },
        resourceUtilization: { l1Agents: 2, avgTimePerCase: 30, timeUnit: 'minutes' }
      }],
      automationOpportunities: [{
        processName: 'Test Process',
        automationScore: 'High',
        scoringFactors: {
          repetitiveness: 8,
          ruleBasedDecisions: 7,
          dataAvailability: 6,
          technicalFeasibility: 8,
          businessImpact: 9
        },
        recommendedTechnologies: [{
          technology: 'RPA',
          description: 'Robotic Process Automation',
          applicability: 'Suitable for repetitive tasks',
          estimatedEffort: '3-6 months'
        }],
        estimatedEffort: '3-6 months',
        priority: 1,
        potentialImpact: 'High efficiency gains'
      }],
      roiAnalysis: {
        scenarios: {
          conservative: { netROI: 50 },
          expected: { netROI: 75 },
          aggressive: { netROI: 100 }
        },
        totalROIProjection: 75,
        recommendedScenario: 'Expected'
      },
      implementationRoadmap: {
        phases: [],
        riskAssessment: { overallRisk: 'Medium' },
        changeManagement: {},
        successMetrics: {},
        vendorRecommendations: []
      },
      executiveSummary: {
        totalOpportunities: 1,
        highPriorityCount: 1,
        estimatedAnnualSavings: 50000,
        recommendedStartingPoint: 'Start with RPA implementation',
        keyRecommendations: ['Implement RPA'],
        nextSteps: ['Conduct detailed analysis']
      },
      generatedAt: new Date().toISOString(),
      status: 'completed'
    };

    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      analysisResults: mockAnalysisResults,
      processingStartedAt: new Date('2023-01-01T10:00:00Z'),
      processingCompletedAt: new Date('2023-01-01T10:03:00Z'),
      createdAt: new Date('2023-01-01T10:00:00Z'),
      updatedAt: new Date('2023-01-01T10:03:00Z'),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.status).toBe('completed');
    expect(responseData.analysis).toBeDefined();
    expect(responseData.analysis.id).toBe('test-analysis-id');
    expect(responseData.processingTime).toBe('3m 0s');
    expect(mockPrismaFindUnique).toHaveBeenCalledWith({
      where: { id: 'test-analysis-id' },
      select: expect.objectContaining({
        id: true,
        status: true,
        analysisResults: true,
      }),
    });
  });

  it('should return processing status for ongoing analysis', async () => {
    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'processing',
      analysisResults: null,
      processingStartedAt: new Date(Date.now() - 60000), // 1 minute ago
      processingCompletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.status).toBe('processing');
    expect(responseData.message).toContain('Analysis is still in progress');
    expect(responseData.estimatedCompletionTime).toBeDefined();
  });

  it('should return failed status for failed analysis', async () => {
    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'failed',
      analysisResults: {
        error: 'AI service unavailable',
        timestamp: new Date().toISOString(),
      },
      processingStartedAt: new Date(),
      processingCompletedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(500);
    expect(responseData.status).toBe('failed');
    expect(responseData.error).toContain('Analysis failed to complete');
    expect(responseData.details).toBe('AI service unavailable');
  });

  it('should return 404 for non-existent analysis', async () => {
    mockPrismaFindUnique.mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/non-existent-id');
    const response = await GET(request, { params: { id: 'non-existent-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(404);
    expect(responseData.error).toBe('Analysis not found');
  });

  it('should validate analysis ID format', async () => {
    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/invalid');
    const response = await GET(request, { params: { id: 'invalid' } });
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid analysis ID provided');
    expect(mockPrismaFindUnique).not.toHaveBeenCalled();
  });

  it('should handle database connection errors', async () => {
    mockPrismaFindUnique.mockRejectedValue(new Error('Connection timeout'));

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(503);
    expect(responseData.error).toContain('Database connection issue');
  });

  it('should handle completed analysis with missing results', async () => {
    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      analysisResults: null, // Missing results despite completed status
      processingStartedAt: new Date(),
      processingCompletedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(500);
    expect(responseData.error).toBe('Analysis completed but results are missing');
  });

  it('should optimize large analysis results for performance', async () => {
    const largeAnalysisResults = {
      id: 'test-analysis-id',
      processInventory: [],
      automationOpportunities: [],
      roiAnalysis: {
        scenarios: {
          conservative: { 
            netROI: 50,
            assumptions: Array(20).fill('Long assumption text that should be truncated')
          },
          expected: { 
            netROI: 75,
            assumptions: Array(20).fill('Long assumption text that should be truncated')
          },
          aggressive: { 
            netROI: 100,
            assumptions: Array(20).fill('Long assumption text that should be truncated')
          }
        },
        totalROIProjection: 75,
        recommendedScenario: 'Expected'
      },
      implementationRoadmap: {
        phases: [],
        riskAssessment: { overallRisk: 'Medium' },
        changeManagement: {
          trainingRequirements: Array(20).fill('Training requirement'),
          communicationStrategy: Array(20).fill('Communication strategy')
        },
        successMetrics: {},
        vendorRecommendations: Array(20).fill({
          technology: 'Test Tech',
          description: 'Test Description'
        })
      },
      executiveSummary: {},
      generatedAt: new Date().toISOString(),
      status: 'completed'
    };

    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      analysisResults: largeAnalysisResults,
      processingStartedAt: new Date(),
      processingCompletedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(200);
    
    // Check that large arrays are truncated for performance
    const roadmap = responseData.analysis.implementationRoadmap;
    expect(roadmap.changeManagement.trainingRequirements.length).toBeLessThanOrEqual(5);
    expect(roadmap.changeManagement.communicationStrategy.length).toBeLessThanOrEqual(5);
    expect(roadmap.vendorRecommendations.length).toBeLessThanOrEqual(10);
    
    // Check that assumptions are truncated
    Object.values(responseData.analysis.roiAnalysis.scenarios).forEach((scenario: any) => {
      expect(scenario.assumptions.length).toBeLessThanOrEqual(9); // 8 + "... and additional assumptions"
    });
  });

  it('should calculate processing time correctly', async () => {
    const startTime = new Date('2023-01-01T10:00:00Z');
    const endTime = new Date('2023-01-01T10:02:30Z'); // 2 minutes 30 seconds later

    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      analysisResults: { id: 'test', status: 'completed' },
      processingStartedAt: startTime,
      processingCompletedAt: endTime,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.processingTime).toBe('2m 30s');
  });

  it('should handle SQL injection attempts in ID parameter', async () => {
    const maliciousIds = [
      "'; DROP TABLE automationAnalysis; --",
      "1' OR '1'='1",
      "test-id'; SELECT * FROM users; --",
      "<script>alert('xss')</script>",
    ];

    for (const maliciousId of maliciousIds) {
      const request = new NextRequest(`http://localhost:3000/api/automation-opportunity/results/${encodeURIComponent(maliciousId)}`);
      const response = await GET(request, { params: { id: maliciousId } });
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid analysis ID provided');
      expect(mockPrismaFindUnique).not.toHaveBeenCalled();
    }
  });

  it('should handle very long ID parameters', async () => {
    const veryLongId = 'a'.repeat(1000);

    const request = new NextRequest(`http://localhost:3000/api/automation-opportunity/results/${veryLongId}`);
    const response = await GET(request, { params: { id: veryLongId } });
    const responseData = await response.json();

    // Should handle gracefully without crashing
    expect([400, 404, 500]).toContain(response.status);
  });

  it('should handle empty or null analysis results gracefully', async () => {
    const testCases = [
      { analysisResults: null },
      { analysisResults: {} },
      { analysisResults: { incomplete: true } },
    ];

    for (const testCase of testCases) {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        status: 'completed',
        ...testCase,
        processingStartedAt: new Date(),
        processingCompletedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
      const response = await GET(request, { params: { id: 'test-analysis-id' } });

      // Should handle gracefully
      expect([200, 500]).toContain(response.status);
    }
  });

  it('should handle concurrent requests efficiently', async () => {
    const mockAnalysisResults = {
      id: 'test-analysis-id',
      processInventory: [],
      automationOpportunities: [],
      roiAnalysis: { scenarios: {}, totalROIProjection: 75 },
      implementationRoadmap: {},
      executiveSummary: {},
      generatedAt: new Date().toISOString(),
      status: 'completed'
    };

    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      analysisResults: mockAnalysisResults,
      processingStartedAt: new Date(),
      processingCompletedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Make multiple concurrent requests
    const requests = Array(5).fill(null).map(() => {
      const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
      return GET(request, { params: { id: 'test-analysis-id' } });
    });

    const responses = await Promise.all(requests);

    // All should succeed
    responses.forEach(response => {
      expect(response.status).toBe(200);
    });

    // Should use caching to reduce database calls
    expect(mockPrismaFindUnique).toHaveBeenCalledTimes(1);
  });

  it('should validate analysis result schema and handle invalid data', async () => {
    const invalidAnalysisResults = {
      // Missing required fields
      invalidField: 'should not be here',
      roiAnalysis: 'should be object not string',
    };

    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      analysisResults: invalidAnalysisResults,
      processingStartedAt: new Date(),
      processingCompletedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(200);
    // Should return raw results with warning when validation fails
    expect(responseData.analysis).toBeDefined();
    expect(responseData.analysis.id).toBe('test-analysis-id');
  });

  it('should handle different database error types appropriately', async () => {
    const errorTypes = [
      { error: new Error('Connection timeout'), expectedStatus: 503 },
      { error: new Error('Connection refused'), expectedStatus: 503 },
      { error: new Error('Unknown database error'), expectedStatus: 500 },
      { error: new Error('Query timeout'), expectedStatus: 503 },
    ];

    for (const { error, expectedStatus } of errorTypes) {
      mockPrismaFindUnique.mockRejectedValue(error);

      const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
      const response = await GET(request, { params: { id: 'test-analysis-id' } });

      expect(response.status).toBe(expectedStatus);
    }
  });

  it('should handle processing status with accurate time estimates', async () => {
    const processingStartTime = new Date(Date.now() - 2 * 60 * 1000); // 2 minutes ago

    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'processing',
      analysisResults: null,
      processingStartedAt: processingStartTime,
      processingCompletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.status).toBe('processing');
    expect(responseData.estimatedCompletionTime).toBe('1 minutes'); // 3 - 2 = 1 minute remaining
  });

  it('should handle malformed timestamps gracefully', async () => {
    mockPrismaFindUnique.mockResolvedValue({
      id: 'test-analysis-id',
      status: 'completed',
      analysisResults: { id: 'test', status: 'completed' },
      processingStartedAt: null, // Missing timestamp
      processingCompletedAt: new Date('invalid-date'), // Invalid timestamp
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/results/test-analysis-id');
    const response = await GET(request, { params: { id: 'test-analysis-id' } });
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.processingTime).toBe('Unknown');
  });
});