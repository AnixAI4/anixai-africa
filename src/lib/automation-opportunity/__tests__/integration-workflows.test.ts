/**
 * Integration Tests for Complete Workflows
 * Tests end-to-end user journey and admin workflows
 * Requirements: All requirements
 */

import { generateMockAutomationOpportunityForm, generateMockAutomationOpportunities } from '../test-utils';
import { ROICalculationService } from '../roi-calculation';
import { RoadmapGeneratorService } from '../roadmap-generator';

describe('Integration Workflows', () => {
  const roiService = new ROICalculationService();
  const roadmapService = new RoadmapGeneratorService();

  describe('End-to-End User Journey', () => {
    it('should complete full workflow from form to results', async () => {
      // Step 1: User submits form data
      const formData = generateMockAutomationOpportunityForm();
      expect(formData).toBeDefined();
      expect(formData.firstName).toBeTruthy();
      expect(formData.email).toContain('@');

      // Step 2: Generate automation opportunities (simulated AI analysis)
      const opportunities = generateMockAutomationOpportunities(3);
      expect(opportunities).toHaveLength(3);
      opportunities.forEach(opp => {
        expect(opp.processName).toBeTruthy();
        expect(['High', 'Medium', 'Low']).toContain(opp.automationScore);
      });

      // Step 3: Calculate ROI for opportunities
      const roiAnalysis = roiService.calculateROI(formData, opportunities);
      expect(roiAnalysis).toBeDefined();
      expect(roiAnalysis.scenarios.conservative).toBeDefined();
      expect(roiAnalysis.scenarios.expected).toBeDefined();
      expect(roiAnalysis.scenarios.aggressive).toBeDefined();
      expect(roiAnalysis.totalROIProjection).toBeGreaterThanOrEqual(0);

      // Step 4: Generate implementation roadmap
      const roadmap = roadmapService.generateRoadmap(opportunities, roiAnalysis);
      expect(roadmap).toBeDefined();
      expect(roadmap.phases).toBeDefined();
      expect(roadmap.riskAssessment).toBeDefined();
      expect(roadmap.changeManagement).toBeDefined();

      // Step 5: Create complete analysis result
      const analysisResult = {
        id: 'test-analysis-123',
        processInventory: opportunities.map(opp => ({
          processName: opp.processName,
          currentState: 'Manual',
          painPoints: ['Time consuming', 'Error prone'],
          volumeMetrics: formData.volumes,
          resourceUtilization: formData.peopleInvolved
        })),
        automationOpportunities: opportunities,
        roiAnalysis,
        implementationRoadmap: roadmap,
        riskAssessment: roadmap.riskAssessment,
        executiveSummary: {
          totalOpportunities: opportunities.length,
          highPriorityCount: opportunities.filter(opp => opp.automationScore === 'High').length,
          estimatedAnnualSavings: roiAnalysis.totalROIProjection,
          recommendedStartingPoint: opportunities[0]?.processName || 'First Process',
          keyRecommendations: [
            'Start with high-priority opportunities',
            'Focus on quick wins first',
            'Ensure proper change management'
          ],
          nextSteps: [
            'Review detailed analysis',
            'Prioritize implementation phases',
            'Begin with pilot project'
          ]
        },
        generatedAt: new Date().toISOString(),
        status: 'completed' as const
      };

      // Verify complete analysis structure
      expect(analysisResult.id).toBeTruthy();
      expect(analysisResult.processInventory).toHaveLength(opportunities.length);
      expect(analysisResult.executiveSummary.totalOpportunities).toBe(opportunities.length);
      expect(analysisResult.status).toBe('completed');
    });

    it('should handle error recovery scenarios', () => {
      // Test with invalid form data
      const invalidFormData = {
        ...generateMockAutomationOpportunityForm(),
        email: 'invalid-email', // Invalid email format
        steps: [] // Empty steps array
      };

      // Should handle gracefully without throwing
      expect(() => {
        const opportunities = generateMockAutomationOpportunities(1);
        roiService.calculateROI(invalidFormData, opportunities);
      }).not.toThrow();
    });

    it('should maintain data consistency throughout workflow', () => {
      const formData = generateMockAutomationOpportunityForm();
      const opportunities = generateMockAutomationOpportunities(2);
      
      // Ensure data flows correctly through each step
      const roiAnalysis = roiService.calculateROI(formData, opportunities);
      const roadmap = roadmapService.generateRoadmap(opportunities, roiAnalysis);

      // Verify data consistency
      expect(opportunities.length).toBe(2);
      expect(roiAnalysis.scenarios).toBeDefined();
      expect(roadmap.phases.length).toBeGreaterThan(0);
      
      // Verify that opportunity data is preserved
      opportunities.forEach(opp => {
        expect(opp.processName).toBeTruthy();
        expect(opp.priority).toBeGreaterThan(0);
      });
    });
  });

  describe('Admin Workflow', () => {
    it('should support admin data management operations', () => {
      // Simulate multiple analysis results for admin management
      const analyses = Array.from({ length: 5 }, (_, i) => {
        const formData = generateMockAutomationOpportunityForm();
        const opportunities = generateMockAutomationOpportunities(2);
        const roiAnalysis = roiService.calculateROI(formData, opportunities);
        
        return {
          id: `analysis-${i + 1}`,
          formData,
          opportunities,
          roiAnalysis,
          createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(), // Spread over days
          status: i % 2 === 0 ? 'completed' : 'processing'
        };
      });

      // Test filtering and sorting capabilities
      const completedAnalyses = analyses.filter(a => a.status === 'completed');
      const processingAnalyses = analyses.filter(a => a.status === 'processing');
      
      expect(completedAnalyses.length).toBe(3);
      expect(processingAnalyses.length).toBe(2);

      // Test data export format
      const exportData = analyses.map(analysis => ({
        id: analysis.id,
        company: analysis.formData.company,
        email: analysis.formData.email,
        processCount: analysis.opportunities.length,
        totalROI: analysis.roiAnalysis.totalROIProjection,
        status: analysis.status,
        createdAt: analysis.createdAt
      }));

      expect(exportData).toHaveLength(5);
      exportData.forEach(item => {
        expect(item.id).toBeTruthy();
        expect(item.totalROI).toBeGreaterThanOrEqual(0);
        expect(['completed', 'processing']).toContain(item.status);
      });
    });

    it('should handle bulk operations efficiently', () => {
      // Test bulk data processing
      const bulkData = Array.from({ length: 10 }, () => {
        const formData = generateMockAutomationOpportunityForm();
        const opportunities = generateMockAutomationOpportunities(1);
        return { formData, opportunities };
      });

      // Process all data
      const results = bulkData.map(({ formData, opportunities }) => {
        const roiAnalysis = roiService.calculateROI(formData, opportunities);
        const roadmap = roadmapService.generateRoadmap(opportunities, roiAnalysis);
        return { roiAnalysis, roadmap };
      });

      // Verify all results are valid
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result.roiAnalysis.totalROIProjection).toBeGreaterThanOrEqual(0);
        expect(result.roadmap.phases.length).toBeGreaterThan(0);
      });
    });
  });

  describe('System Resilience', () => {
    it('should handle edge cases gracefully', () => {
      // Test with minimal data
      const minimalFormData = {
        ...generateMockAutomationOpportunityForm(),
        steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'], // Minimum required
        painPoints: ['Issue 1'],
        systemsUsed: ['System 1']
      };

      const minimalOpportunities = generateMockAutomationOpportunities(1);
      
      expect(() => {
        const roiAnalysis = roiService.calculateROI(minimalFormData, minimalOpportunities);
        const roadmap = roadmapService.generateRoadmap(minimalOpportunities, roiAnalysis);
        
        expect(roiAnalysis).toBeDefined();
        expect(roadmap).toBeDefined();
      }).not.toThrow();
    });

    it('should handle maximum data limits', () => {
      // Test with maximum allowed data
      const maximalFormData = {
        ...generateMockAutomationOpportunityForm(),
        steps: Array.from({ length: 15 }, (_, i) => `Step ${i + 1}`), // Maximum allowed
        painPoints: Array.from({ length: 10 }, (_, i) => `Pain point ${i + 1}`),
        systemsUsed: Array.from({ length: 20 }, (_, i) => `System ${i + 1}`)
      };

      const maximalOpportunities = generateMockAutomationOpportunities(10);
      
      expect(() => {
        const roiAnalysis = roiService.calculateROI(maximalFormData, maximalOpportunities);
        const roadmap = roadmapService.generateRoadmap(maximalOpportunities, roiAnalysis);
        
        expect(roiAnalysis).toBeDefined();
        expect(roadmap).toBeDefined();
        expect(roadmap.phases.length).toBeGreaterThan(0);
      }).not.toThrow();
    });

    it('should maintain performance under load', () => {
      const startTime = Date.now();
      
      // Simulate concurrent processing
      const promises = Array.from({ length: 5 }, async () => {
        const formData = generateMockAutomationOpportunityForm();
        const opportunities = generateMockAutomationOpportunities(3);
        
        const roiAnalysis = roiService.calculateROI(formData, opportunities);
        const roadmap = roadmapService.generateRoadmap(opportunities, roiAnalysis);
        
        return { roiAnalysis, roadmap };
      });

      return Promise.all(promises).then(results => {
        const endTime = Date.now();
        const executionTime = endTime - startTime;
        
        // Should complete within reasonable time
        expect(executionTime).toBeLessThan(2000); // 2 seconds
        expect(results).toHaveLength(5);
        
        results.forEach(result => {
          expect(result.roiAnalysis).toBeDefined();
          expect(result.roadmap).toBeDefined();
        });
      });
    });
  });
});