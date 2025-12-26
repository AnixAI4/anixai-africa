import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { NextRequest } from 'next/server';
import { POST } from '../submit/route';
import { prisma } from '@/lib/prisma';
import type { AutomationOpportunityForm } from '@/types/automation-opportunity';

// Mock the external dependencies
jest.mock('@/lib/prisma', () => ({
  prisma: {
    automationAnalysis: {
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock('@/lib/automation-opportunity/ai-analysis', () => ({
  AIAnalysisService: jest.fn().mockImplementation(() => ({
    analyzeAutomationOpportunities: jest.fn().mockResolvedValue({
      id: 'test-analysis-id',
      processInventory: [],
      automationOpportunities: [],
      roiAnalysis: {
        scenarios: {
          conservative: { netROI: 50 },
          expected: { netROI: 75 },
          aggressive: { netROI: 100 },
        },
        totalROIProjection: 75,
        recommendedScenario: 'Expected',
      },
      implementationRoadmap: {},
      executiveSummary: {},
      generatedAt: new Date().toISOString(),
      status: 'completed',
    }),
  })),
}));

jest.mock('@/lib/automation-opportunity/roi-calculation', () => ({
  ROICalculationService: {
    calculateROI: jest.fn().mockReturnValue({
      scenarios: {
        conservative: { netROI: 50 },
        expected: { netROI: 75 },
        aggressive: { netROI: 100 },
      },
      totalROIProjection: 75,
      recommendedScenario: 'Expected',
    }),
  },
}));

// Mock form data for testing
const validFormData: AutomationOpportunityForm = {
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

describe('POST /api/automation-opportunity/submit', () => {
  const mockPrismaCreate = prisma.automationAnalysis.create as jest.MockedFunction<any>;
  const mockPrismaUpdate = prisma.automationAnalysis.update as jest.MockedFunction<any>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mock responses
    mockPrismaCreate.mockResolvedValue({
      id: 'test-submission-id',
      firstName: validFormData.firstName,
      lastName: validFormData.lastName,
      email: validFormData.email,
      company: validFormData.company,
      role: validFormData.role,
      industry: validFormData.industry,
      status: 'processing',
      createdAt: new Date(),
    });

    mockPrismaUpdate.mockResolvedValue({
      id: 'test-submission-id',
      status: 'completed',
    });
  });

  it('should successfully submit valid form data', async () => {
    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: validFormData }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.status).toBe('success');
    expect(responseData.id).toBe('test-submission-id');
    expect(responseData.message).toContain('Analysis started successfully');
    expect(mockPrismaCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        firstName: validFormData.firstName,
        lastName: validFormData.lastName,
        email: validFormData.email.toLowerCase(),
        company: validFormData.company,
        role: validFormData.role,
        industry: validFormData.industry,
        status: 'processing',
        processingStartedAt: expect.any(Date),
      }),
    });
  });

  it('should reject invalid form data with validation errors', async () => {
    const invalidFormData = {
      ...validFormData,
      email: 'invalid-email', // Invalid email format
      steps: ['Step 1'], // Too few steps (minimum 5 required)
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: invalidFormData }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
    expect(responseData.details).toBeDefined();
    expect(Array.isArray(responseData.details)).toBe(true);
    expect(mockPrismaCreate).not.toHaveBeenCalled();
  });

  it('should enforce rate limiting', async () => {
    const request1 = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.1',
      },
      body: JSON.stringify({ formData: validFormData }),
    });

    const request2 = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.1',
      },
      body: JSON.stringify({ formData: validFormData }),
    });

    const request3 = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.1',
      },
      body: JSON.stringify({ formData: validFormData }),
    });

    // First two requests should succeed
    const response1 = await POST(request1);
    const response2 = await POST(request2);
    
    expect(response1.status).toBe(200);
    expect(response2.status).toBe(200);

    // Third request should be rate limited
    const response3 = await POST(request3);
    const responseData3 = await response3.json();

    expect(response3.status).toBe(429);
    expect(responseData3.error).toContain('Rate limit exceeded');
  });

  it('should sanitize input data', async () => {
    const formDataWithWhitespace = {
      ...validFormData,
      firstName: '  John  ',
      lastName: '  Doe  ',
      email: '  JOHN.DOE@EXAMPLE.COM  ',
      company: '  Test Company  ',
      steps: ['  Step 1  ', '  Step 2  ', '  Step 3  ', '  Step 4  ', '  Step 5  '],
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: formDataWithWhitespace }),
    });

    const response = await POST(request);
    
    expect(response.status).toBe(200);
    expect(mockPrismaCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
      }),
    });
  });

  it('should handle missing request body', async () => {
    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
  });

  it('should handle database errors gracefully', async () => {
    mockPrismaCreate.mockRejectedValue(new Error('Database connection failed'));

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: validFormData }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(500);
    expect(responseData.error).toContain('Failed to submit automation opportunity analysis');
  });

  it('should validate required fields', async () => {
    const incompleteFormData = {
      firstName: 'John',
      lastName: 'Doe',
      // Missing required fields
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: incompleteFormData }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
    expect(responseData.details).toBeDefined();
    expect(responseData.details.length).toBeGreaterThan(0);
  });

  it('should validate process steps count', async () => {
    const formDataWithTooFewSteps = {
      ...validFormData,
      steps: ['Step 1', 'Step 2'], // Only 2 steps, minimum is 5
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: formDataWithTooFewSteps }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
    expect(responseData.details.some((detail: any) => 
      detail.message.includes('At least 5 process steps are required')
    )).toBe(true);
  });

  it('should validate budget range consistency', async () => {
    const formDataWithInvalidBudget = {
      ...validFormData,
      budgetRange: {
        min: 50000,
        max: 10000, // Max is less than min
        currency: 'USD'
      }
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: formDataWithInvalidBudget }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
    expect(responseData.details.some((detail: any) => 
      detail.message.includes('Maximum budget must be greater than or equal to minimum budget')
    )).toBe(true);
  });

  it('should validate email format strictly', async () => {
    const formDataWithInvalidEmails = [
      { ...validFormData, email: 'plainaddress' },
      { ...validFormData, email: '@missingdomain.com' },
      { ...validFormData, email: 'missing@.com' },
      { ...validFormData, email: 'spaces @domain.com' },
    ];

    for (const invalidFormData of formDataWithInvalidEmails) {
      const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ formData: invalidFormData }),
      });

      const response = await POST(request);
      const responseData = await response.json();

      expect(response.status).toBe(400);
      expect(responseData.error).toBe('Invalid form data');
      expect(responseData.details.some((detail: any) => 
        detail.field === 'email'
      )).toBe(true);
    }
  });

  it('should validate numeric fields properly', async () => {
    const formDataWithInvalidNumbers = {
      ...validFormData,
      volumes: {
        frequency: 'daily',
        volume: -5, // Negative volume
        unit: 'requests'
      },
      peopleInvolved: {
        l1Agents: -1, // Negative agents
        avgTimePerCase: 0, // Zero time
        timeUnit: 'minutes'
      },
      errorReworkPercentage: 150 // Over 100%
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: formDataWithInvalidNumbers }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
    expect(responseData.details.length).toBeGreaterThan(0);
  });

  it('should handle malformed JSON gracefully', async () => {
    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: '{ invalid json',
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(500);
    expect(responseData.error).toContain('Failed to submit automation opportunity analysis');
  });

  it('should handle very large request bodies', async () => {
    const largeFormData = {
      ...validFormData,
      steps: Array(100).fill('Very long step description that repeats many times to create a large payload'),
      painPoints: Array(50).fill('Very long pain point description'),
      systemsUsed: Array(50).fill('Very long system name'),
      constraints: Array(50).fill('Very long constraint description'),
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: largeFormData }),
    });

    const response = await POST(request);
    
    // Should either succeed or fail gracefully (not crash)
    expect([200, 400, 413, 500]).toContain(response.status);
  });

  it('should validate array field lengths', async () => {
    const formDataWithTooManySteps = {
      ...validFormData,
      steps: Array(20).fill('Step'), // More than 15 steps
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: formDataWithTooManySteps }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
    expect(responseData.details.some((detail: any) => 
      detail.message.includes('Maximum 15 process steps allowed')
    )).toBe(true);
  });

  it('should handle concurrent submissions from same IP', async () => {
    const requests = Array(3).fill(null).map(() => 
      new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '192.168.1.100',
        },
        body: JSON.stringify({ formData: validFormData }),
      })
    );

    const responses = await Promise.all(requests.map(req => POST(req)));
    
    // First two should succeed, third should be rate limited
    expect(responses[0].status).toBe(200);
    expect(responses[1].status).toBe(200);
    expect(responses[2].status).toBe(429);
  });

  it('should validate required enum fields', async () => {
    const formDataWithInvalidEnums = {
      ...validFormData,
      role: 'INVALID_ROLE',
      industry: 'INVALID_INDUSTRY',
      volumes: {
        frequency: 'invalid_frequency',
        volume: 100,
        unit: 'requests'
      }
    };

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: formDataWithInvalidEnums }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(400);
    expect(responseData.error).toBe('Invalid form data');
    expect(responseData.details.length).toBeGreaterThan(0);
  });

  it('should handle AI service failures gracefully', async () => {
    // Mock AI service to fail
    const { AIAnalysisService } = require('@/lib/automation-opportunity/ai-analysis');
    const mockAnalysisService = AIAnalysisService as jest.MockedClass<typeof AIAnalysisService>;
    mockAnalysisService.prototype.analyzeAutomationOpportunities.mockRejectedValue(
      new Error('AI service unavailable')
    );

    const request = new NextRequest('http://localhost:3000/api/automation-opportunity/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formData: validFormData }),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(200); // Initial submission should succeed
    expect(responseData.status).toBe('success');
    expect(responseData.id).toBeDefined();

    // Wait a bit for async processing to complete
    await new Promise(resolve => setTimeout(resolve, 100));

    // Verify that the analysis was marked as failed
    expect(mockPrismaUpdate).toHaveBeenCalledWith({
      where: { id: responseData.id },
      data: {
        status: 'failed',
        processingCompletedAt: expect.any(Date),
      },
    });
  });
});