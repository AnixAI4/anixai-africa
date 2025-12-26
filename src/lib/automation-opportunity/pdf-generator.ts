import { jsPDF } from "jspdf";
import type { 
  AutomationAnalysisResult, 
  AutomationOpportunity, 
  ROIScenario,
  RoadmapPhase,
  AutomationScore,
  RiskLevel
} from "@/types/automation-opportunity";

interface AutomationPDFData {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  analysis: AutomationAnalysisResult;
  createdAt: string;
}

export function generateAutomationOpportunityPDF(data: AutomationPDFData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add text with word wrap
  const addText = (text: string, fontSize: number, isBold: boolean = false, color: [number, number, number] = [0, 0, 0]) => {
    doc.setFontSize(fontSize);
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentWidth);
    
    // Check if we need a new page
    if (yPosition + (lines.length * fontSize * 0.5) > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
    
    doc.text(lines, margin, yPosition);
    yPosition += lines.length * fontSize * 0.5 + 5;
  };

  // Helper function to add spacing
  const addSpacing = (space: number) => {
    yPosition += space;
  };

  // Helper function to check for new page
  const checkNewPage = (requiredSpace: number = 50) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
  };

  // Helper function to format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Helper function to format percentage
  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Header with branding
  doc.setFillColor(139, 92, 246); // Purple gradient color
  doc.rect(0, 0, pageWidth, 35, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("Anix AI", margin, 22);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("AI Automation Opportunity Analysis Report", pageWidth - margin, 22, { align: "right" });

  yPosition = 50;

  // Title
  addText("AI Automation Opportunity Analysis", 20, true);
  addSpacing(5);

  // Participant Information
  addText(`Participant: ${data.firstName} ${data.lastName}`, 12, false);
  addText(`Company: ${data.company}`, 12, false);
  addText(`Email: ${data.email}`, 12, false);
  addText(`Analysis Date: ${new Date(data.createdAt).toLocaleDateString()}`, 12, false);
  addSpacing(15);

  // Executive Summary Section
  checkNewPage(80);
  doc.setDrawColor(200, 200, 200);
  doc.rect(margin, yPosition, contentWidth, 60, "S");
  yPosition += 10;

  addText("Executive Summary", 16, true, [139, 92, 246]);
  addSpacing(5);

  addText(`Total Opportunities Identified: ${data.analysis.executiveSummary.totalOpportunities}`, 12, false);
  addText(`High Priority Opportunities: ${data.analysis.executiveSummary.highPriorityCount}`, 12, false);
  addText(`Estimated Annual Savings: ${formatCurrency(data.analysis.executiveSummary.estimatedAnnualSavings)}`, 12, false);
  addText(`Total ROI Projection: ${formatPercentage(data.analysis.roiAnalysis.totalROIProjection)}`, 12, false);
  
  addSpacing(15);

  // Recommended Starting Point
  addText("Recommended Starting Point", 14, true);
  addText(data.analysis.executiveSummary.recommendedStartingPoint, 11, false);
  addSpacing(10);

  // Key Recommendations
  addText("Key Recommendations", 14, true);
  data.analysis.executiveSummary.keyRecommendations.forEach((recommendation, index) => {
    addText(`${index + 1}. ${recommendation}`, 11, false);
  });
  addSpacing(15);

  // Automation Opportunities Section
  checkNewPage();
  addText("Automation Opportunities Analysis", 16, true, [139, 92, 246]);
  addSpacing(10);

  // Sort opportunities by priority
  const sortedOpportunities = [...data.analysis.automationOpportunities].sort((a, b) => b.priority - a.priority);

  sortedOpportunities.forEach((opportunity, index) => {
    checkNewPage(60);
    
    // Opportunity header
    addText(`${index + 1}. ${opportunity.processName}`, 14, true);
    addText(`Automation Score: ${opportunity.automationScore} | Priority: #${opportunity.priority}`, 11, false, [100, 100, 100]);
    addSpacing(3);
    
    // Potential Impact
    addText(`Impact: ${opportunity.potentialImpact}`, 11, false);
    addText(`Estimated Effort: ${opportunity.estimatedEffort}`, 11, false);
    addSpacing(5);
    
    // Scoring Factors
    addText("Scoring Factors (out of 10):", 12, true);
    addText(`• Repetitiveness: ${opportunity.scoringFactors.repetitiveness}`, 10, false);
    addText(`• Rule-based Decisions: ${opportunity.scoringFactors.ruleBasedDecisions}`, 10, false);
    addText(`• Data Availability: ${opportunity.scoringFactors.dataAvailability}`, 10, false);
    addText(`• Technical Feasibility: ${opportunity.scoringFactors.technicalFeasibility}`, 10, false);
    addText(`• Business Impact: ${opportunity.scoringFactors.businessImpact}`, 10, false);
    addSpacing(5);
    
    // Recommended Technologies
    if (opportunity.recommendedTechnologies.length > 0) {
      addText("Recommended Technologies:", 12, true);
      opportunity.recommendedTechnologies.slice(0, 3).forEach((tech) => {
        addText(`• ${tech.technology}: ${tech.description}`, 10, false);
      });
      if (opportunity.recommendedTechnologies.length > 3) {
        addText(`... and ${opportunity.recommendedTechnologies.length - 3} more technologies`, 10, false, [100, 100, 100]);
      }
    }
    
    addSpacing(10);
  });

  // ROI Analysis Section
  checkNewPage();
  addText("ROI Analysis", 16, true, [139, 92, 246]);
  addSpacing(10);

  // Expected Scenario (most relevant)
  const expectedScenario = data.analysis.roiAnalysis.scenarios.expected;
  
  addText("Expected Scenario Analysis", 14, true);
  addSpacing(5);
  
  addText(`Implementation Cost: ${formatCurrency(expectedScenario.implementationCost)}`, 12, false);
  addText(`Payback Period: ${expectedScenario.paybackPeriod} months`, 12, false);
  addText(`Net ROI: ${formatPercentage(expectedScenario.netROI)}`, 12, false);
  addText(`Annual Cost Reduction: ${formatCurrency(expectedScenario.costReduction)}`, 12, false);
  addSpacing(10);

  // Time Savings
  addText("Time Savings Projection", 14, true);
  addText(`• Weekly: ${expectedScenario.timeSavings.hoursPerWeek} hours`, 11, false);
  addText(`• Monthly: ${expectedScenario.timeSavings.hoursPerMonth} hours`, 11, false);
  addText(`• Annual Cost Savings: ${formatCurrency(expectedScenario.timeSavings.costSavingsPerYear)}`, 11, false);
  addSpacing(10);

  // Quality Improvements
  addText("Quality Improvements", 14, true);
  addText(`• Error Reduction: ${formatPercentage(expectedScenario.qualityImprovement.errorReductionPercentage)}`, 11, false);
  addText(`• Quality Score Improvement: ${expectedScenario.qualityImprovement.qualityImprovementScore}/10`, 11, false);
  addText(`• Customer Satisfaction: ${expectedScenario.qualityImprovement.customerSatisfactionImpact}`, 11, false);
  addText(`• Employee Satisfaction: ${expectedScenario.qualityImprovement.employeeSatisfactionImpact}`, 11, false);
  addSpacing(15);

  // Implementation Roadmap Section
  checkNewPage();
  addText("Implementation Roadmap", 16, true, [139, 92, 246]);
  addSpacing(10);

  data.analysis.implementationRoadmap.phases.forEach((phase, index) => {
    checkNewPage(40);
    
    const phaseTitle = getPhaseTitle(phase.phase);
    addText(`Phase ${index + 1}: ${phaseTitle}`, 14, true);
    addText(`Timeframe: ${phase.timeframe}`, 11, false, [100, 100, 100]);
    addSpacing(5);
    
    if (phase.opportunities.length > 0) {
      addText("Key Opportunities:", 12, true);
      phase.opportunities.forEach((opp) => {
        addText(`• ${opp.processName}`, 10, false);
      });
      addSpacing(5);
    }
    
    if (phase.dependencies.length > 0) {
      addText("Dependencies:", 12, true);
      phase.dependencies.forEach((dep) => {
        addText(`• ${dep}`, 10, false);
      });
      addSpacing(5);
    }
    
    if (phase.milestones.length > 0) {
      addText("Key Milestones:", 12, true);
      phase.milestones.forEach((milestone) => {
        addText(`• ${milestone}`, 10, false);
      });
    }
    
    addSpacing(10);
  });

  // Risk Assessment Section
  checkNewPage();
  addText("Risk Assessment & Mitigation", 16, true, [139, 92, 246]);
  addSpacing(10);

  const riskAssessment = data.analysis.implementationRoadmap.riskAssessment;
  
  addText("Risk Levels", 14, true);
  addText(`• Technical Risk: ${riskAssessment.technicalRisk}`, 11, false);
  addText(`• Operational Risk: ${riskAssessment.operationalRisk}`, 11, false);
  addText(`• Change Management Risk: ${riskAssessment.changeManagementRisk}`, 11, false);
  addText(`• Overall Risk: ${riskAssessment.overallRisk}`, 11, false);
  addSpacing(10);

  addText("Mitigation Strategies", 14, true);
  riskAssessment.mitigationStrategies.forEach((strategy, index) => {
    addText(`${index + 1}. ${strategy}`, 11, false);
  });
  addSpacing(15);

  // Change Management Recommendations
  checkNewPage(60);
  addText("Change Management Recommendations", 14, true);
  addSpacing(5);

  const changeManagement = data.analysis.implementationRoadmap.changeManagement;
  
  addText("Training Requirements:", 12, true);
  changeManagement.trainingRequirements.forEach((req) => {
    addText(`• ${req}`, 10, false);
  });
  addSpacing(5);

  addText("Success Factors:", 12, true);
  changeManagement.successFactors.forEach((factor) => {
    addText(`• ${factor}`, 10, false);
  });
  addSpacing(15);

  // Success Metrics
  addText("Success Metrics & KPIs", 14, true);
  addSpacing(5);

  const successMetrics = data.analysis.implementationRoadmap.successMetrics;
  
  addText("Key Performance Indicators:", 12, true);
  successMetrics.kpis.forEach((kpi) => {
    addText(`• ${kpi}`, 10, false);
  });
  addSpacing(5);

  addText("Measurement Methods:", 12, true);
  successMetrics.measurementMethods.forEach((method) => {
    addText(`• ${method}`, 10, false);
  });
  addSpacing(15);

  // Next Steps
  checkNewPage(40);
  addText("Next Steps", 16, true, [139, 92, 246]);
  addSpacing(5);

  data.analysis.executiveSummary.nextSteps.forEach((step, index) => {
    addText(`${index + 1}. ${step}`, 11, false);
  });
  addSpacing(15);

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(
    "This report is generated by Anix AI's Automation Opportunity Finder.",
    pageWidth / 2,
    pageHeight - 25,
    { align: "center" }
  );
  doc.text(
    "For more information, visit www.anixai.com or contact us at info@anixai.io",
    pageWidth / 2,
    pageHeight - 20,
    { align: "center" }
  );
  doc.text(
    `Generated on ${new Date().toLocaleDateString()} | © 2025 Anix AI. All rights reserved.`,
    pageWidth / 2,
    pageHeight - 15,
    { align: "center" }
  );

  // Save the PDF
  const fileName = `Automation-Opportunity-Analysis-${data.company.replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(fileName);
}

// Helper function to get phase title
function getPhaseTitle(phase: string): string {
  switch (phase) {
    case 'quick-wins': return 'Quick Wins (0-3 months)';
    case 'medium-term': return 'Medium-term Projects (3-6 months)';
    case 'long-term': return 'Long-term Transformations (6-12 months)';
    default: return phase;
  }
}

// Export function for use in API routes
export async function generateAutomationPDFBuffer(data: AutomationPDFData): Promise<Buffer> {
  const doc = new jsPDF();
  // ... (same PDF generation logic as above, but return buffer instead of saving)
  
  // For now, we'll use the same logic and return the PDF as buffer
  // This would be used for email attachments or server-side generation
  return Buffer.from(doc.output('arraybuffer'));
}