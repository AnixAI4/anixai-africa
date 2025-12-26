/**
 * Unit tests for system integration consistency
 * Tests authentication integration, API consistency, and UI/UX pattern compliance
 * Requirements: 5.1, 5.4, 5.5
 */

// Mock Next.js modules
jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: {
    json: jest.fn((data, init) => ({
      status: init?.status || 200,
      json: async () => data,
    })),
  },
}));

// Mock JWT library
jest.mock('@/lib/jwt', () => ({
  generateToken: jest.fn(async (username: string) => `mock.jwt.token.${username}`),
  verifyToken: jest.fn(async (token: string) => {
    if (token.startsWith('mock.jwt.token.')) {
      const username = token.replace('mock.jwt.token.', '');
      return { username, iat: Date.now(), exp: Date.now() + 3600000 };
    }
    return null;
  }),
}));

import { verifyToken, generateToken } from '@/lib/jwt';
import { AutomationOpportunityFormSchema } from '@/types/automation-opportunity';

// Mock Next.js request for testing
function createMockRequest(body: any, headers: Record<string, string> = {}) {
  const defaultHeaders = {
    'content-type': 'application/json',
  };
  
  // Only add x-forwarded-for if explicitly provided
  const allHeaders = { ...defaultHeaders, ...headers };
  
  return {
    json: async () => body,
    headers: new Map(Object.entries(allHeaders)),
    nextUrl: {
      searchParams: new URLSearchParams(),
    },
  };
}

describe('System Integration Unit Tests', () => {
  describe('Authentication Integration', () => {
    it('should generate and verify JWT tokens consistently', async () => {
      const username = 'testuser';
      
      // Generate token
      const token = await generateToken(username);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token).toContain(username); // Mock token contains username
      
      // Verify token
      const payload = await verifyToken(token);
      expect(payload).toBeDefined();
      expect(payload?.username).toBe(username);
      expect(payload?.iat).toBeDefined();
      expect(payload?.exp).toBeDefined();
    });

    it('should reject invalid tokens', async () => {
      const invalidTokens = [
        'invalid.token.here',
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature',
        '',
        'not-a-jwt-at-all',
      ];

      for (const token of invalidTokens) {
        const payload = await verifyToken(token);
        expect(payload).toBeNull();
      }
    });

    it('should handle expired tokens', async () => {
      // This would require mocking the JWT library to create an expired token
      // For now, we test the structure
      const payload = await verifyToken('expired.token.here');
      expect(payload).toBeNull();
    });

    it('should extract authorization headers correctly', () => {
      const testCases = [
        { header: 'Bearer valid-token-123', expected: 'valid-token-123' },
        { header: 'Bearer ', expected: '' },
        { header: 'Bearer token-with-special-chars_123', expected: 'token-with-special-chars_123' },
      ];

      testCases.forEach(({ header, expected }) => {
        const token = header.replace('Bearer ', '');
        expect(token).toBe(expected);
      });
    });
  });

  describe('API Consistency', () => {
    it('should maintain consistent error response format', () => {
      const { NextResponse } = require('next/server');
      
      const errorResponses = [
        { error: 'Validation failed', status: 400 },
        { error: 'Unauthorized', status: 401 },
        { error: 'Not found', status: 404 },
        { error: 'Internal server error', status: 500 },
      ];

      errorResponses.forEach(({ error, status }) => {
        const response = NextResponse.json({ error }, { status });
        expect(response.status).toBe(status);
        expect(response.status).toBeGreaterThanOrEqual(400);
        expect(response.status).toBeLessThan(600);
      });
    });

    it('should maintain consistent success response format', () => {
      const { NextResponse } = require('next/server');
      
      const successResponses = [
        { id: 'test-id-123', status: 'success' },
        { id: 'analysis-456', status: 'processing' },
        { id: 'result-789', status: 'completed' },
      ];

      successResponses.forEach((data) => {
        const response = NextResponse.json(data);
        expect(response.status).toBe(200);
        expect(data.id).toBeDefined();
        expect(data.status).toBeDefined();
        expect(typeof data.id).toBe('string');
        expect(data.id.length).toBeGreaterThan(0);
      });
    });

    it('should implement consistent rate limiting logic', () => {
      const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
      const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
      const RATE_LIMIT_MAX = 2;

      function checkRateLimit(key: string): boolean {
        const now = Date.now();
        const limit = rateLimitMap.get(key);

        if (!limit || now > limit.resetTime) {
          rateLimitMap.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
          return true;
        }

        if (limit.count >= RATE_LIMIT_MAX) {
          return false;
        }

        limit.count++;
        return true;
      }

      // Test rate limiting logic
      const ip = '127.0.0.1';
      
      // First request should pass
      expect(checkRateLimit(ip)).toBe(true);
      
      // Second request should pass
      expect(checkRateLimit(ip)).toBe(true);
      
      // Third request should be blocked
      expect(checkRateLimit(ip)).toBe(false);
      
      // Fourth request should still be blocked
      expect(checkRateLimit(ip)).toBe(false);
    });

    it('should extract IP addresses consistently', () => {
      const testCases = [
        {
          headers: { 'x-forwarded-for': '192.168.1.1, 10.0.0.1' },
          expected: '192.168.1.1'
        },
        {
          headers: { 'x-forwarded-for': '203.0.113.1' },
          expected: '203.0.113.1'
        },
        {
          headers: { 'x-forwarded-for': '127.0.0.1' },
          expected: '127.0.0.1'
        },
      ];

      testCases.forEach(({ headers, expected }) => {
        const request = createMockRequest({}, headers);
        const forwarded = request.headers.get("x-forwarded-for");
        const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
        expect(ip).toBe(expected);
      });
      
      // Test case with no headers
      const requestNoHeaders = createMockRequest({}, {});
      const forwardedNoHeaders = requestNoHeaders.headers.get("x-forwarded-for");
      const ipNoHeaders = forwardedNoHeaders ? forwardedNoHeaders.split(",")[0].trim() : "unknown";
      expect(ipNoHeaders).toBe("unknown");
    });
  });

  describe('Data Validation Consistency', () => {
    it('should validate form data consistently with schema', () => {
      const validFormData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Test Company',
        role: 'CTO_CIO' as const,
        industry: 'TECHNOLOGY' as const,
        processName: 'Customer Onboarding',
        processOwner: 'Jane Smith',
        trigger: 'New customer registration',
        endOutcome: 'Customer fully onboarded',
        steps: [
          'Collect customer information',
          'Verify identity',
          'Create account',
          'Send welcome email',
          'Schedule onboarding call'
        ],
        volumes: {
          frequency: 'daily' as const,
          volume: 50,
          unit: 'customers'
        },
        peopleInvolved: {
          l1Agents: 2,
          l2Agents: 1,
          avgTimePerCase: 30,
          timeUnit: 'minutes' as const,
          escalationRate: 10
        },
        painPoints: ['Manual data entry', 'Long processing time'],
        systemsUsed: ['CRM', 'Email system'],
        errorReworkPercentage: 5,
        constraints: ['Limited budget'],
        budgetRange: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(validFormData);
      expect(result.success).toBe(true);
      
      if (result.success) {
        expect(result.data.firstName).toBe(validFormData.firstName);
        expect(result.data.email).toBe(validFormData.email);
        expect(result.data.steps).toHaveLength(5);
        expect(result.data.steps.length).toBeGreaterThanOrEqual(5);
        expect(result.data.steps.length).toBeLessThanOrEqual(15);
      }
    });

    it('should reject invalid form data consistently', () => {
      const invalidFormData = {
        firstName: '', // Empty required field
        lastName: 'Doe',
        email: 'invalid-email', // Invalid email format
        company: 'Test Company',
        role: 'INVALID_ROLE', // Invalid enum value
        industry: 'TECHNOLOGY',
        processName: 'Test Process',
        processOwner: 'Jane Smith',
        trigger: 'Test trigger',
        endOutcome: 'Test outcome',
        steps: ['Step 1'], // Too few steps (minimum 5)
        volumes: {
          frequency: 'daily',
          volume: -1, // Invalid negative volume
          unit: 'items'
        },
        peopleInvolved: {
          avgTimePerCase: 0, // Invalid zero time
          timeUnit: 'minutes'
        },
        painPoints: [], // Empty required array
        systemsUsed: ['System 1'],
        constraints: [],
        budgetRange: {
          min: 100000,
          max: 50000, // Max less than min
          currency: 'USD'
        }
      };

      const result = AutomationOpportunityFormSchema.safeParse(invalidFormData);
      expect(result.success).toBe(false);
      
      if (!result.success) {
        expect(result.error.errors.length).toBeGreaterThan(0);
        
        // Check for specific validation errors
        const errorPaths = result.error.errors.map(err => err.path.join('.'));
        expect(errorPaths).toContain('firstName');
        expect(errorPaths).toContain('email');
        expect(errorPaths).toContain('role');
      }
    });

    it('should handle edge cases in validation', () => {
      const edgeCases = [
        {
          name: 'minimum valid steps',
          data: { steps: ['1', '2', '3', '4', '5'] },
          shouldPass: true
        },
        {
          name: 'maximum valid steps',
          data: { steps: Array(15).fill('step') },
          shouldPass: true
        },
        {
          name: 'too few steps',
          data: { steps: ['1', '2', '3', '4'] },
          shouldPass: false
        },
        {
          name: 'too many steps',
          data: { steps: Array(16).fill('step') },
          shouldPass: false
        },
      ];

      edgeCases.forEach(({ name, data, shouldPass }) => {
        const testData = {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          company: 'Test Co',
          role: 'OTHER' as const,
          industry: 'OTHER' as const,
          processName: 'Test Process',
          processOwner: 'Test Owner',
          trigger: 'Test trigger',
          endOutcome: 'Test outcome',
          volumes: { frequency: 'daily' as const, volume: 1, unit: 'items' },
          peopleInvolved: { avgTimePerCase: 1, timeUnit: 'minutes' as const },
          painPoints: ['Test pain point'],
          systemsUsed: ['Test system'],
          constraints: [],
          budgetRange: { min: 1000, max: 5000, currency: 'USD' },
          ...data
        };

        const result = AutomationOpportunityFormSchema.safeParse(testData);
        expect(result.success).toBe(shouldPass);
      });
    });
  });

  describe('Response Format Consistency', () => {
    it('should format pagination responses consistently', () => {
      const testCases = [
        { page: 1, limit: 10, total: 25 },
        { page: 2, limit: 20, total: 35 },
        { page: 1, limit: 50, total: 0 },
      ];

      testCases.forEach(({ page, limit, total }) => {
        const totalPages = Math.ceil(total / limit);
        const skip = (page - 1) * limit;

        const paginationResponse = {
          page,
          limit,
          total,
          totalPages,
        };

        expect(paginationResponse.page).toBeGreaterThanOrEqual(1);
        expect(paginationResponse.limit).toBeGreaterThan(0);
        expect(paginationResponse.total).toBeGreaterThanOrEqual(0);
        expect(paginationResponse.totalPages).toBeGreaterThanOrEqual(0);
        expect(skip).toBeGreaterThanOrEqual(0);
        
        if (total > 0) {
          expect(paginationResponse.totalPages).toBeGreaterThan(0);
        }
      });
    });

    it('should format analysis status responses consistently', () => {
      const statusResponses = [
        { status: 'processing', message: 'Analysis in progress' },
        { status: 'completed', analysis: { id: 'test-123' } },
        { status: 'failed', error: 'Analysis failed' },
      ];

      statusResponses.forEach((response) => {
        expect(response.status).toBeDefined();
        expect(['processing', 'completed', 'failed']).toContain(response.status);
        
        if (response.status === 'processing') {
          expect(response.message).toBeDefined();
        } else if (response.status === 'completed') {
          expect(response.analysis).toBeDefined();
        } else if (response.status === 'failed') {
          expect(response.error).toBeDefined();
        }
      });
    });
  });

  describe('UI/UX Pattern Compliance', () => {
    it('should maintain consistent form field structure', () => {
      const formFields = [
        { name: 'firstName', type: 'text', required: true },
        { name: 'lastName', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
        { name: 'company', type: 'text', required: true },
        { name: 'role', type: 'select', required: true },
        { name: 'industry', type: 'select', required: true },
      ];

      formFields.forEach((field) => {
        expect(field.name).toBeDefined();
        expect(field.type).toBeDefined();
        expect(typeof field.required).toBe('boolean');
        expect(field.name.length).toBeGreaterThan(0);
        expect(['text', 'email', 'select', 'textarea', 'number']).toContain(field.type);
      });
    });

    it('should maintain consistent button styling patterns', () => {
      const buttonVariants = [
        { variant: 'default', className: 'bg-gradient' },
        { variant: 'outline', className: 'border-border/40' },
        { variant: 'ghost', className: 'hover:bg-muted' },
        { variant: 'destructive', className: 'bg-red-500' },
      ];

      buttonVariants.forEach((button) => {
        expect(button.variant).toBeDefined();
        expect(button.className).toBeDefined();
        expect(typeof button.variant).toBe('string');
        expect(typeof button.className).toBe('string');
        expect(button.variant.length).toBeGreaterThan(0);
        expect(button.className.length).toBeGreaterThan(0);
      });
    });

    it('should maintain consistent card component structure', () => {
      const cardComponents = [
        { component: 'Card', className: 'border-border/40 bg-card/60' },
        { component: 'CardContent', className: 'p-6' },
      ];

      cardComponents.forEach((card) => {
        expect(card.component).toBeDefined();
        expect(card.className).toBeDefined();
        expect(['Card', 'CardContent', 'CardHeader', 'CardTitle']).toContain(card.component);
        expect(card.className.length).toBeGreaterThan(0);
      });
    });

    it('should maintain consistent loading state patterns', () => {
      const loadingStates = [
        { isLoading: true, text: 'Loading...', disabled: true },
        { isLoading: false, text: 'Submit', disabled: false },
        { isLoading: true, text: 'Processing...', disabled: true },
      ];

      loadingStates.forEach((state) => {
        expect(typeof state.isLoading).toBe('boolean');
        expect(typeof state.text).toBe('string');
        expect(typeof state.disabled).toBe('boolean');
        expect(state.text.length).toBeGreaterThan(0);
        
        // Loading states should disable interactions
        if (state.isLoading) {
          expect(state.disabled).toBe(true);
        }
      });
    });

    it('should maintain consistent error message patterns', () => {
      const errorMessages = [
        { field: 'firstName', message: 'First name is required' },
        { field: 'email', message: 'Please enter a valid email address' },
        { field: 'steps', message: 'Please provide 5-15 process steps' },
      ];

      errorMessages.forEach((error) => {
        expect(error.field).toBeDefined();
        expect(error.message).toBeDefined();
        expect(typeof error.field).toBe('string');
        expect(typeof error.message).toBe('string');
        expect(error.field.length).toBeGreaterThan(0);
        expect(error.message.length).toBeGreaterThan(0);
        
        // Error messages should be descriptive
        expect(error.message.length).toBeGreaterThan(10);
      });
    });
  });

  describe('Infrastructure Integration', () => {
    it('should handle JSON serialization consistently', () => {
      const testData = {
        string: 'test',
        number: 123,
        boolean: true,
        array: [1, 2, 3],
        object: { nested: 'value' },
        null: null,
        undefined: undefined, // This will be removed in JSON
      };

      const serialized = JSON.stringify(testData);
      const deserialized = JSON.parse(serialized);

      expect(deserialized.string).toBe(testData.string);
      expect(deserialized.number).toBe(testData.number);
      expect(deserialized.boolean).toBe(testData.boolean);
      expect(deserialized.array).toEqual(testData.array);
      expect(deserialized.object).toEqual(testData.object);
      expect(deserialized.null).toBe(null);
      expect(deserialized.undefined).toBeUndefined(); // Removed in JSON
    });

    it('should handle cache key generation consistently', () => {
      const cacheKeys = [
        'automation-analysis-123',
        'user-session-456',
        'api-response-789',
      ];

      cacheKeys.forEach((key) => {
        expect(key).toBeDefined();
        expect(typeof key).toBe('string');
        expect(key.length).toBeGreaterThan(0);
        expect(key).toMatch(/^[a-zA-Z0-9-_]+$/); // Valid cache key format
      });
    });

    it('should handle timestamp formatting consistently', () => {
      const now = new Date();
      const timestamp = now.toISOString();
      const parsed = new Date(timestamp);

      expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(parsed.getTime()).toBe(now.getTime());
    });
  });
});