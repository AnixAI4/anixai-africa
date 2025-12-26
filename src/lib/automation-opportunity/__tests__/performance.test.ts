/**
 * Performance Testing for AI Automation Opportunity Finder
 * Tests system performance with large datasets and concurrent operations
 * Requirements: 2.1, 6.2, 6.5
 */

import { ROICalculationService } from '../roi-calculation';
import { generateMockAutomationOpportunityForm, generateMockAutomationOpportunities } from '../test-utils';

describe('Performance Testing', () => {
  const roiService = new ROICalculationService();

  describe('ROI Calculation Performance', () => {
    it('should handle large datasets efficiently', () => {
      const startTime = Date.now();
      
      // Generate large dataset
      const formData = generateMockAutomationOpportunityForm();
      const opportunities = Array.from({ length: 100 }, () => 
        generateMockAutomationOpportunities(1)[0]
      );

      // Perform calculations
      const results = opportunities.map(opp => 
        roiService.calculateROI(formData, [opp])
      );

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Performance assertions
      expect(results).toHaveLength(100);
      expect(executionTime).toBeLessThan(5000); // Should complete within 5 seconds
      
      // Verify all results are valid
      results.forEach(result => {
        expect(result.scenarios.conservative).toBeDefined();
        expect(result.scenarios.expected).toBeDefined();
        expect(result.scenarios.aggressive).toBeDefined();
      });
    });

    it('should handle concurrent calculations', async () => {
      const startTime = Date.now();
      
      // Create concurrent calculation promises
      const promises = Array.from({ length: 10 }, async () => {
        const formData = generateMockAutomationOpportunityForm();
        const opportunities = generateMockAutomationOpportunities(5);
        return roiService.calculateROI(formData, opportunities);
      });

      // Execute concurrently
      const results = await Promise.all(promises);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Performance assertions
      expect(results).toHaveLength(10);
      expect(executionTime).toBeLessThan(3000); // Should complete within 3 seconds
      
      // Verify all results are valid
      results.forEach(result => {
        expect(result.totalROIProjection).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Memory Usage', () => {
    it('should not cause memory leaks with repeated operations', () => {
      const initialMemory = process.memoryUsage().heapUsed;
      
      // Perform many operations
      for (let i = 0; i < 1000; i++) {
        const formData = generateMockAutomationOpportunityForm();
        const opportunities = generateMockAutomationOpportunities(2);
        roiService.calculateROI(formData, opportunities);
      }

      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }

      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = finalMemory - initialMemory;
      
      // Memory should not increase significantly (less than 50MB)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
    });
  });

  describe('Data Processing Performance', () => {
    it('should efficiently process large form data', () => {
      const startTime = Date.now();
      
      // Create large form data
      const formData = {
        ...generateMockAutomationOpportunityForm(),
        steps: Array.from({ length: 15 }, (_, i) => `Step ${i + 1}: Process large amount of data`),
        painPoints: Array.from({ length: 10 }, (_, i) => `Pain point ${i + 1}`),
        systemsUsed: Array.from({ length: 20 }, (_, i) => `System ${i + 1}`),
        constraints: Array.from({ length: 15 }, (_, i) => `Constraint ${i + 1}`)
      };

      const opportunities = generateMockAutomationOpportunities(10);
      const result = roiService.calculateROI(formData, opportunities);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Performance assertions
      expect(executionTime).toBeLessThan(1000); // Should complete within 1 second
      expect(result).toBeDefined();
      expect(result.scenarios).toBeDefined();
    });
  });
});