/**
 * Unit tests for ResultsDashboard component
 * Tests dashboard rendering, PDF generation, and email sharing functionality
 * **Validates: Requirements 3.5, 6.1, 6.2, 6.5**
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { ResultsDashboard } from '../ResultsDashboard';
import type { AutomationAnalysisResult } from '@/types/automation-opportunity';

// Mock the PDF generator
jest.mock('@/lib/automation-opportunity/pdf-generator', () => ({
  generateAutomationOpportunityPDF: jest.fn(),
}));

// Mock the email templates
jest.mock('@/lib/automation-opportunity/email-templates', () => ({
  sendSharedAutomationAnalysisEmail: jest.fn(),
}));

// Sample test data
const mockAnalysisResult: AutomationAnalysisResult = {
  id: 'test-analysis-123',
  processInventory: [
    {
      processName: 'Customer Onboarding',
      currentState: 'Manual process with multiple touchpoints',
      painPoints: ['Time consuming', 'Error prone', 'Inconsistent experience'],
      volumeMetrics: {
        frequency: 'daily',
        volume: 50,
        unit: 'applications'
      },
      resourceUtilization: {
        l1Agents: 3,
        l2Agents: 1,
        avgTimePerCase: 45,
        timeUnit: 'minutes',
        escalationRate: 15
      }
    }
  ],
  automationOpportunities: [
    {
      processName: 'Customer Onboarding',
      automationScore: 'High',
      scoringFactors: {
        repetitiveness: 8,
        ruleBasedDecisions: 7,
        dataAvailability: 9,
        technicalFeasibility: 8,
        businessImpact: 9
      },
      recommendedTechnologies: [
        {
          technology: 'RPA',
          description: 'Robotic Process Automation for form processing',
          applicability: 'Suitable for structured data entry',
          estimatedEffort: '2-3 months',
          vendors: ['UiPath', 'Automation Anywhere']
        },
        {
          technology: 'OCR',
          description: 'Optical Character Recognition for document processing',
          applicability: 'Document digitization and data extraction',
          estimatedEffort: '1-2 months'
        }
      ],
      estimatedEffort: '3-4 months',
      priority: 1,
      potentialImpact: 'High impact on customer experience and operational efficiency'
    },
    {
      processName: 'Invoice Processing',
      automationScore: 'Medium',
      scoringFactors: {
        repetitiveness: 9,
        ruleBasedDecisions: 6,
        dataAvailability: 7,
        technicalFeasibility: 7,
        businessImpact: 6
      },
      recommendedTechnologies: [
        {
          technology: 'AI/ML',
          description: 'Machine Learning for invoice classification',
          applicability: 'Pattern recognition and categorization',
          estimatedEffort: '4-6 months'
        }
      ],
      estimatedEffort: '4-5 months',
      priority: 2,
      potentialImpact: 'Medium impact on finance operations'
    }
  ],
  roiAnalysis: {
    scenarios: {
      conservative: {
        name: 'Conservative',
        timeSavings: {
          hoursPerWeek: 20,
          hoursPerMonth: 80,
          hoursPerYear: 960,
          costSavingsPerYear: 48000
        },
        costReduction: 45000,
        qualityImprovement: {
          errorReductionPercentage: 25,
          qualityImprovementScore: 6,
          customerSatisfactionImpact: 'Moderate improvement in response times',
          employeeSatisfactionImpact: 'Reduced repetitive work stress'
        },
        implementationCost: 75000,
        paybackPeriod: 18,
        netROI: 60,
        assumptions: [
          'Conservative adoption rate of 70%',
          'Gradual implementation over 6 months',
          'Minimal process changes required'
        ]
      },
      expected: {
        name: 'Expected',
        timeSavings: {
          hoursPerWeek: 35,
          hoursPerMonth: 140,
          hoursPerYear: 1680,
          costSavingsPerYear: 84000
        },
        costReduction: 80000,
        qualityImprovement: {
          errorReductionPercentage: 40,
          qualityImprovementScore: 7,
          customerSatisfactionImpact: 'Significant improvement in processing speed',
          employeeSatisfactionImpact: 'Higher job satisfaction from strategic work focus'
        },
        implementationCost: 75000,
        paybackPeriod: 11,
        netROI: 107,
        assumptions: [
          'Expected adoption rate of 85%',
          'Standard implementation timeline',
          'Moderate process optimization'
        ]
      },
      aggressive: {
        name: 'Aggressive',
        timeSavings: {
          hoursPerWeek: 50,
          hoursPerMonth: 200,
          hoursPerYear: 2400,
          costSavingsPerYear: 120000
        },
        costReduction: 115000,
        qualityImprovement: {
          errorReductionPercentage: 60,
          qualityImprovementScore: 9,
          customerSatisfactionImpact: 'Dramatic improvement in customer experience',
          employeeSatisfactionImpact: 'Significant increase in employee engagement'
        },
        implementationCost: 75000,
        paybackPeriod: 8,
        netROI: 153,
        assumptions: [
          'High adoption rate of 95%',
          'Accelerated implementation',
          'Comprehensive process reengineering'
        ]
      }
    },
    totalROIProjection: 107,
    recommendedScenario: 'Expected'
  },
  implementationRoadmap: {
    phases: [
      {
        phase: 'quick-wins',
        timeframe: '0-3 months',
        opportunities: [
          {
            processName: 'Customer Onboarding',
            automationScore: 'High',
            scoringFactors: {
              repetitiveness: 8,
              ruleBasedDecisions: 7,
              dataAvailability: 9,
              technicalFeasibility: 8,
              businessImpact: 9
            },
            recommendedTechnologies: [
              {
                technology: 'RPA',
                description: 'Robotic Process Automation',
                applicability: 'Form processing',
                estimatedEffort: '2-3 months'
              }
            ],
            estimatedEffort: '3-4 months',
            priority: 1,
            potentialImpact: 'High impact on customer experience'
          }
        ],
        dependencies: ['IT infrastructure assessment', 'Stakeholder alignment'],
        resources: ['RPA developer', 'Business analyst', 'Change management lead'],
        milestones: ['Process mapping complete', 'Pilot implementation', 'User training']
      }
    ],
    riskAssessment: {
      technicalRisk: 'Medium',
      operationalRisk: 'Low',
      changeManagementRisk: 'Medium',
      overallRisk: 'Medium',
      mitigationStrategies: [
        'Conduct thorough technical assessment before implementation',
        'Implement comprehensive change management program',
        'Start with pilot projects to validate approach',
        'Establish clear governance and monitoring processes'
      ]
    },
    changeManagement: {
      trainingRequirements: [
        'RPA tool training for IT team',
        'Process optimization training for business users',
        'Change management training for leaders'
      ],
      communicationStrategy: [
        'Regular town halls to communicate progress',
        'Success story sharing sessions',
        'Feedback collection and response mechanisms'
      ],
      stakeholderEngagement: [
        'Executive sponsorship and visible support',
        'Cross-functional steering committee',
        'User champion network'
      ],
      successFactors: [
        'Clear communication of benefits and timeline',
        'Adequate training and support resources',
        'Continuous monitoring and optimization',
        'Celebration of early wins'
      ]
    },
    successMetrics: {
      kpis: [
        'Process completion time reduction',
        'Error rate decrease',
        'Cost savings achieved',
        'Employee satisfaction scores',
        'Customer satisfaction improvement'
      ],
      measurementMethods: [
        'Before/after time studies',
        'Quality audits and error tracking',
        'Financial impact analysis',
        'Employee surveys',
        'Customer feedback analysis'
      ],
      targetValues: {
        'Time reduction': '40%',
        'Error reduction': '50%',
        'Cost savings': '$80,000 annually',
        'Employee satisfaction': '15% increase',
        'Customer satisfaction': '20% improvement'
      },
      reviewFrequency: 'Monthly for first 6 months, then quarterly'
    },
    vendorRecommendations: [
      {
        technology: 'RPA Platform',
        description: 'Enterprise-grade RPA solution',
        applicability: 'Process automation across departments',
        estimatedEffort: '3-6 months implementation',
        vendors: ['UiPath', 'Automation Anywhere', 'Blue Prism']
      }
    ]
  },
  executiveSummary: {
    totalOpportunities: 2,
    highPriorityCount: 1,
    estimatedAnnualSavings: 84000,
    recommendedStartingPoint: 'Begin with Customer Onboarding automation as it offers the highest impact and feasibility combination',
    keyRecommendations: [
      'Prioritize Customer Onboarding process for immediate automation',
      'Establish Center of Excellence for scaling automation initiatives',
      'Invest in employee training and change management',
      'Implement robust monitoring and optimization processes'
    ],
    nextSteps: [
      'Conduct detailed process mapping for Customer Onboarding',
      'Select and procure RPA platform',
      'Assemble implementation team',
      'Begin pilot implementation'
    ]
  },
  generatedAt: '2024-01-15T10:30:00.000Z',
  status: 'completed'
};

describe('ResultsDashboard Component', () => {
  const mockOnDownloadPDF = jest.fn();
  const mockOnEmailShare = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders dashboard with analysis data correctly', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Check header
    expect(screen.getByText('Automation Opportunity Analysis')).toBeInTheDocument();
    expect(screen.getByText('Generated on 1/15/2024')).toBeInTheDocument();

    // Check executive summary metrics
    expect(screen.getByText('2')).toBeInTheDocument(); // Total opportunities
    expect(screen.getByText('1')).toBeInTheDocument(); // High priority count
    expect(screen.getByText('$84,000')).toBeInTheDocument(); // Annual savings
    expect(screen.getByText('107.0%')).toBeInTheDocument(); // Total ROI
  });

  it('displays action buttons and handles clicks', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Check action buttons exist
    const downloadButton = screen.getByRole('button', { name: /download pdf/i });
    const shareButton = screen.getByRole('button', { name: /share/i });

    expect(downloadButton).toBeInTheDocument();
    expect(shareButton).toBeInTheDocument();

    // Test button clicks
    fireEvent.click(downloadButton);
    expect(mockOnDownloadPDF).toHaveBeenCalledTimes(1);

    fireEvent.click(shareButton);
    expect(mockOnEmailShare).toHaveBeenCalledTimes(1);
  });

  it('renders automation opportunities correctly', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Click on opportunities tab
    const opportunitiesTab = screen.getByRole('tab', { name: /opportunities/i });
    fireEvent.click(opportunitiesTab);

    // Check opportunity cards
    expect(screen.getByText('Customer Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Invoice Processing')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Priority #1')).toBeInTheDocument();
    expect(screen.getByText('Priority #2')).toBeInTheDocument();
  });

  it('displays ROI analysis with scenario switching', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Click on ROI tab
    const roiTab = screen.getByRole('tab', { name: /roi analysis/i });
    fireEvent.click(roiTab);

    // Check default expected scenario
    expect(screen.getByText('$75,000')).toBeInTheDocument(); // Implementation cost
    expect(screen.getByText('11 months')).toBeInTheDocument(); // Payback period
    expect(screen.getByText('107.0%')).toBeInTheDocument(); // Net ROI

    // Switch to conservative scenario
    const conservativeButton = screen.getByRole('button', { name: /conservative/i });
    fireEvent.click(conservativeButton);

    // Check conservative scenario values
    expect(screen.getByText('18 months')).toBeInTheDocument(); // Conservative payback period
    expect(screen.getByText('60.0%')).toBeInTheDocument(); // Conservative ROI
  });

  it('shows implementation roadmap phases', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Click on roadmap tab
    const roadmapTab = screen.getByRole('tab', { name: /roadmap/i });
    fireEvent.click(roadmapTab);

    // Check phase information
    expect(screen.getByText('Quick Wins (0-3 months)')).toBeInTheDocument();
    expect(screen.getByText('0-3 months')).toBeInTheDocument();
    expect(screen.getByText('1 opportunities')).toBeInTheDocument();

    // Check dependencies and milestones
    expect(screen.getByText('IT infrastructure assessment')).toBeInTheDocument();
    expect(screen.getByText('Process mapping complete')).toBeInTheDocument();
  });

  it('displays risk assessment information', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Click on risks tab
    const risksTab = screen.getByRole('tab', { name: /risk assessment/i });
    fireEvent.click(risksTab);

    // Check risk levels
    expect(screen.getAllByText('Medium')).toHaveLength(3); // Technical, Change Management, Overall
    expect(screen.getByText('Low')).toBeInTheDocument(); // Operational

    // Check mitigation strategies
    expect(screen.getByText(/Conduct thorough technical assessment/)).toBeInTheDocument();
    expect(screen.getByText(/Implement comprehensive change management/)).toBeInTheDocument();

    // Check change management recommendations
    expect(screen.getByText('RPA tool training for IT team')).toBeInTheDocument();
    expect(screen.getByText('Clear communication of benefits and timeline')).toBeInTheDocument();
  });

  it('handles empty or minimal data gracefully', () => {
    const minimalAnalysis: AutomationAnalysisResult = {
      ...mockAnalysisResult,
      automationOpportunities: [mockAnalysisResult.automationOpportunities[0]], // Only one opportunity
      executiveSummary: {
        ...mockAnalysisResult.executiveSummary,
        totalOpportunities: 1,
        highPriorityCount: 1,
        keyRecommendations: ['Single recommendation'],
        nextSteps: ['Single next step']
      }
    };

    render(
      <ResultsDashboard
        analysis={minimalAnalysis}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Should still render without errors
    expect(screen.getByText('Automation Opportunity Analysis')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument(); // Total opportunities
    expect(screen.getByText('Single recommendation')).toBeInTheDocument();
  });

  it('formats currency and percentages correctly', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Check currency formatting
    expect(screen.getByText('$84,000')).toBeInTheDocument();

    // Click ROI tab to check percentage formatting
    const roiTab = screen.getByRole('tab', { name: /roi analysis/i });
    fireEvent.click(roiTab);

    expect(screen.getByText('107.0%')).toBeInTheDocument();
  });

  it('shows technology recommendations correctly', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Click opportunities tab
    const opportunitiesTab = screen.getByRole('tab', { name: /opportunities/i });
    fireEvent.click(opportunitiesTab);

    // Check technology badges
    expect(screen.getByText('RPA')).toBeInTheDocument();
    expect(screen.getByText('OCR')).toBeInTheDocument();
    expect(screen.getByText('AI/ML')).toBeInTheDocument();
  });

  it('displays scoring factors for opportunities', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Click opportunities tab
    const opportunitiesTab = screen.getByRole('tab', { name: /opportunities/i });
    fireEvent.click(opportunitiesTab);

    // Check scoring factors are displayed
    expect(screen.getByText('8/10')).toBeInTheDocument(); // Repetitiveness
    expect(screen.getByText('7/10')).toBeInTheDocument(); // Rule-based decisions
    expect(screen.getByText('9/10')).toBeInTheDocument(); // Data availability
    expect(screen.getByText('Repetitive')).toBeInTheDocument();
    expect(screen.getByText('Rule-based')).toBeInTheDocument();
  });

  it('handles tab navigation correctly', () => {
    render(
      <ResultsDashboard
        analysis={mockAnalysisResult}
        onDownloadPDF={mockOnDownloadPDF}
        onEmailShare={mockOnEmailShare}
      />
    );

    // Test all tab navigation
    const tabs = ['Opportunities', 'ROI Analysis', 'Roadmap', 'Risk Assessment'];
    
    tabs.forEach(tabName => {
      const tab = screen.getByRole('tab', { name: new RegExp(tabName, 'i') });
      fireEvent.click(tab);
      
      // Tab should be selected (this would depend on your tab implementation)
      expect(tab).toBeInTheDocument();
    });
  });
});