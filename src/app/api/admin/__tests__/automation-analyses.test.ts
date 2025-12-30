import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { NextRequest } from 'next/server';
import { GET } from '../automation-analyses/route';
import { GET as GET_EXPORT } from '../automation-analyses/export/route';
import { GET as GET_BY_ID, DELETE, PATCH } from '../automation-analyses/[id]/route';
import { prisma } from '@/lib/prisma';

// Mock the prisma client
jest.mock('@/lib/prisma', () => ({
  prisma: {
    automationAnalysis: {
      findMany: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
  },
}));

describe('Admin Automation Analyses API Endpoints', () => {
  const mockPrismaFindMany = prisma.automationAnalysis.findMany as jest.MockedFunction<any>;
  const mockPrismaCount = prisma.automationAnalysis.count as jest.MockedFunction<any>;
  const mockPrismaGroupBy = prisma.automationAnalysis.groupBy as jest.MockedFunction<any>;
  const mockPrismaFindUnique = prisma.automationAnalysis.findUnique as jest.MockedFunction<any>;
  const mockPrismaDelete = prisma.automationAnalysis.delete as jest.MockedFunction<any>;
  const mockPrismaUpdate = prisma.automationAnalysis.update as jest.MockedFunction<any>;

  const mockAnalysisData = {
    id: 'test-analysis-id',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    company: 'Test Company',
    role: 'CTO_CIO',
    industry: 'TECHNOLOGY',
    status: 'completed',
    createdAt: new Date('2023-01-01T10:00:00Z'),
    updatedAt: new Date('2023-01-01T10:03:00Z'),
    processingStartedAt: new Date('2023-01-01T10:00:00Z'),
    processingCompletedAt: new Date('2023-01-01T10:03:00Z'),
    processData: {
      processName: 'Test Process',
      processOwner: 'John Doe',
      trigger: 'Manual request',
      endOutcome: 'Process completed',
      steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
      volumes: { frequency: 'daily', volume: 100, unit: 'requests' },
      peopleInvolved: { l1Agents: 2, l2Agents: 1, avgTimePerCase: 30, timeUnit: 'minutes' },
      painPoints: ['Manual process', 'Time consuming'],
      systemsUsed: ['CRM', 'Email'],
      errorReworkPercentage: 5,
      constraints: ['Budget limitations'],
      budgetRange: { min: 10000, max: 50000, currency: 'USD' }
    },
    analysisResults: {
      id: 'test-analysis-id',
      processInventory: [],
      automationOpportunities: [],
      roiAnalysis: {
        scenarios: {
          conservative: { netROI: 50 },
          expected: { netROI: 75 },
          aggressive: { netROI: 100 }
        },
        totalROIProjection: 75,
        recommendedScenario: 'Expected'
      },
      implementationRoadmap: {},
      executiveSummary: {
        totalOpportunities: 1,
        highPriorityCount: 1,
        estimatedAnnualSavings: 50000
      },
      generatedAt: new Date().toISOString(),
      status: 'completed'
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/admin/automation-analyses', () => {
    it('should return paginated list of analyses with default parameters', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);
      mockPrismaCount.mockResolvedValue(1);
      mockPrismaGroupBy.mockResolvedValue([
        { status: 'completed', _count: { status: 1 } }
      ]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses');
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.analyses).toHaveLength(1);
      expect(responseData.pagination.page).toBe(1);
      expect(responseData.pagination.limit).toBe(50);
      expect(responseData.pagination.total).toBe(1);
      expect(responseData.summary).toBeDefined();
      expect(mockPrismaFindMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 50,
        select: expect.objectContaining({
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          company: true,
          role: true,
          industry: true,
          status: true,
          processData: true,
        }),
      });
    });

    it('should filter analyses by status', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);
      mockPrismaCount.mockResolvedValue(1);
      mockPrismaGroupBy.mockResolvedValue([]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses?status=completed');
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockPrismaFindMany).toHaveBeenCalledWith({
        where: { status: 'completed' },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 50,
        select: expect.any(Object),
      });
    });

    it('should filter analyses by industry and role', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);
      mockPrismaCount.mockResolvedValue(1);
      mockPrismaGroupBy.mockResolvedValue([]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses?industry=TECHNOLOGY&role=CTO_CIO');
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockPrismaFindMany).toHaveBeenCalledWith({
        where: { industry: 'TECHNOLOGY', role: 'CTO_CIO' },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 50,
        select: expect.any(Object),
      });
    });

    it('should search analyses by text', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);
      mockPrismaCount.mockResolvedValue(1);
      mockPrismaGroupBy.mockResolvedValue([]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses?search=John');
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockPrismaFindMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { firstName: { contains: 'John', mode: 'insensitive' } },
            { lastName: { contains: 'John', mode: 'insensitive' } },
            { email: { contains: 'John', mode: 'insensitive' } },
            { company: { contains: 'John', mode: 'insensitive' } },
          ]
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 50,
        select: expect.any(Object),
      });
    });

    it('should handle pagination correctly', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);
      mockPrismaCount.mockResolvedValue(100);
      mockPrismaGroupBy.mockResolvedValue([]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses?page=2&limit=25');
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.pagination.page).toBe(2);
      expect(responseData.pagination.limit).toBe(25);
      expect(responseData.pagination.total).toBe(100);
      expect(responseData.pagination.totalPages).toBe(4);
      expect(mockPrismaFindMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: 'desc' },
        skip: 25, // (page - 1) * limit
        take: 25,
        select: expect.any(Object),
      });
    });

    it('should sort analyses by different fields', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);
      mockPrismaCount.mockResolvedValue(1);
      mockPrismaGroupBy.mockResolvedValue([]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses?sortBy=company&sortOrder=asc');
      const response = await GET(request);

      expect(response.status).toBe(200);
      expect(mockPrismaFindMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { company: 'asc' },
        skip: 0,
        take: 50,
        select: expect.any(Object),
      });
    });

    it('should handle database errors gracefully', async () => {
      mockPrismaFindMany.mockRejectedValue(new Error('Database connection failed'));

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses');
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch automation analyses');
    });

    it('should include summary statistics', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);
      mockPrismaCount.mockResolvedValue(1);
      mockPrismaGroupBy
        .mockResolvedValueOnce([{ status: 'completed', _count: { status: 1 } }])
        .mockResolvedValueOnce([{ industry: 'TECHNOLOGY', _count: { industry: 1 } }])
        .mockResolvedValueOnce([mockAnalysisData]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses');
      const response = await GET(request);
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.summary).toBeDefined();
      expect(responseData.summary.totalAnalyses).toBe(1);
      expect(responseData.summary.statusBreakdown).toBeDefined();
      expect(responseData.summary.industryBreakdown).toBeDefined();
      expect(responseData.summary.recentActivity).toBeDefined();
    });
  });

  describe('GET /api/admin/automation-analyses/export', () => {
    it('should export analyses as CSV by default', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/export');
      const response = await GET_EXPORT(request);

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('text/csv');
      expect(response.headers.get('Content-Disposition')).toContain('attachment');
      expect(response.headers.get('Content-Disposition')).toContain('.csv');
    });

    it('should export analyses as JSON when requested', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/export?format=json');
      const response = await GET_EXPORT(request);

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('application/json');
      expect(response.headers.get('Content-Disposition')).toContain('attachment');
      expect(response.headers.get('Content-Disposition')).toContain('.json');
    });

    it('should apply filters to export', async () => {
      mockPrismaFindMany.mockResolvedValue([mockAnalysisData]);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/export?status=completed&industry=TECHNOLOGY');
      const response = await GET_EXPORT(request);

      expect(response.status).toBe(200);
      expect(mockPrismaFindMany).toHaveBeenCalledWith({
        where: { status: 'completed', industry: 'TECHNOLOGY' },
        orderBy: { createdAt: 'desc' },
        include: {},
      });
    });

    it('should handle export errors gracefully', async () => {
      mockPrismaFindMany.mockRejectedValue(new Error('Database error'));

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/export');
      const response = await GET_EXPORT(request);
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to export automation analyses');
    });
  });

  describe('GET /api/admin/automation-analyses/[id]', () => {
    it('should return complete analysis data for valid ID', async () => {
      mockPrismaFindUnique.mockResolvedValue(mockAnalysisData);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id');
      const response = await GET_BY_ID(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.id).toBe('test-analysis-id');
      expect(responseData.contactInfo).toBeDefined();
      expect(responseData.processData).toBeDefined();
      expect(responseData.analysisResults).toBeDefined();
      expect(responseData.metadata).toBeDefined();
      expect(responseData.metadata.processingTimeSeconds).toBe(180); // 3 minutes
    });

    it('should return 400 for invalid ID format', async () => {
      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/invalid');
      const response = await GET_BY_ID(request, { params: { id: 'invalid' } });
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid analysis ID provided');
      expect(mockPrismaFindUnique).not.toHaveBeenCalled();
    });

    it('should return 404 for non-existent analysis', async () => {
      mockPrismaFindUnique.mockResolvedValue(null);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/non-existent-id');
      const response = await GET_BY_ID(request, { params: { id: 'non-existent-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(404);
      expect(responseData.error).toBe('Analysis not found');
    });

    it('should handle database errors gracefully', async () => {
      mockPrismaFindUnique.mockRejectedValue(new Error('Database connection failed'));

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id');
      const response = await GET_BY_ID(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to fetch analysis');
    });
  });

  describe('DELETE /api/admin/automation-analyses/[id]', () => {
    it('should successfully delete existing analysis', async () => {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        firstName: 'John',
        lastName: 'Doe',
        company: 'Test Company'
      });
      mockPrismaDelete.mockResolvedValue(mockAnalysisData);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id', {
        method: 'DELETE'
      });
      const response = await DELETE(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.message).toContain('deleted successfully');
      expect(responseData.deletedAnalysis.id).toBe('test-analysis-id');
      expect(mockPrismaDelete).toHaveBeenCalledWith({
        where: { id: 'test-analysis-id' }
      });
    });

    it('should return 400 for invalid ID format', async () => {
      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/invalid', {
        method: 'DELETE'
      });
      const response = await DELETE(request, { params: { id: 'invalid' } });
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid analysis ID provided');
      expect(mockPrismaFindUnique).not.toHaveBeenCalled();
    });

    it('should return 404 for non-existent analysis', async () => {
      mockPrismaFindUnique.mockResolvedValue(null);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/non-existent-id', {
        method: 'DELETE'
      });
      const response = await DELETE(request, { params: { id: 'non-existent-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(404);
      expect(responseData.error).toBe('Analysis not found');
      expect(mockPrismaDelete).not.toHaveBeenCalled();
    });

    it('should handle foreign key constraint errors', async () => {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        firstName: 'John',
        lastName: 'Doe',
        company: 'Test Company'
      });
      mockPrismaDelete.mockRejectedValue(new Error('Foreign key constraint'));

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id', {
        method: 'DELETE'
      });
      const response = await DELETE(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(409);
      expect(responseData.error).toContain('Cannot delete analysis due to related data');
    });

    it('should handle general database errors', async () => {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        firstName: 'John',
        lastName: 'Doe',
        company: 'Test Company'
      });
      mockPrismaDelete.mockRejectedValue(new Error('Database connection failed'));

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id', {
        method: 'DELETE'
      });
      const response = await DELETE(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to delete analysis');
    });
  });

  describe('PATCH /api/admin/automation-analyses/[id]', () => {
    it('should successfully update analysis status', async () => {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        status: 'processing'
      });
      mockPrismaUpdate.mockResolvedValue({
        id: 'test-analysis-id',
        status: 'completed',
        updatedAt: new Date(),
        firstName: 'John',
        lastName: 'Doe',
        company: 'Test Company'
      });

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      });
      const response = await PATCH(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.success).toBe(true);
      expect(responseData.updatedAnalysis.status).toBe('completed');
      expect(responseData.changes.status).toBe('completed');
      expect(mockPrismaUpdate).toHaveBeenCalledWith({
        where: { id: 'test-analysis-id' },
        data: { status: 'completed', updatedAt: expect.any(Date) },
        select: expect.any(Object)
      });
    });

    it('should return 400 for invalid ID format', async () => {
      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/invalid', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      });
      const response = await PATCH(request, { params: { id: 'invalid' } });
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid analysis ID provided');
      expect(mockPrismaFindUnique).not.toHaveBeenCalled();
    });

    it('should return 404 for non-existent analysis', async () => {
      mockPrismaFindUnique.mockResolvedValue(null);

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/non-existent-id', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      });
      const response = await PATCH(request, { params: { id: 'non-existent-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(404);
      expect(responseData.error).toBe('Analysis not found');
      expect(mockPrismaUpdate).not.toHaveBeenCalled();
    });

    it('should return 400 for invalid status value', async () => {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        status: 'processing'
      });

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'invalid-status' })
      });
      const response = await PATCH(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toContain('Invalid status value');
      expect(mockPrismaUpdate).not.toHaveBeenCalled();
    });

    it('should return 400 for no valid updates', async () => {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        status: 'processing'
      });

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invalidField: 'value' })
      });
      const response = await PATCH(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('No valid updates provided');
      expect(mockPrismaUpdate).not.toHaveBeenCalled();
    });

    it('should handle database errors gracefully', async () => {
      mockPrismaFindUnique.mockResolvedValue({
        id: 'test-analysis-id',
        status: 'processing'
      });
      mockPrismaUpdate.mockRejectedValue(new Error('Database connection failed'));

      const request = new NextRequest('http://localhost:3000/api/admin/automation-analyses/test-analysis-id', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      });
      const response = await PATCH(request, { params: { id: 'test-analysis-id' } });
      const responseData = await response.json();

      expect(response.status).toBe(500);
      expect(responseData.error).toBe('Failed to update analysis');
    });
  });
});