import { jsPDF } from "jspdf";
import type { AutomationAnalysisResult, AutomationOpportunity, RoadmapPhase } from "@/types/automation-opportunity";

interface PDFData {
  firstName: string;
  lastName: string;
  company: string;
  analysis: AutomationAnalysisResult;
  generatedAt: string;
}

export function generateAutomationOpportunityPDF(data: PDFData): Buffer {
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
  doc.rect(0, 0, pageWidth, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("Anix AI", margin, 20);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("AI Automation Opportunity Analysis Report", pageWidth - margin, 20, { align: "right" });

  yPosition = 45;

  // Title
  addText("AI Automation Opportunity Analysis", 18, true);
  addSpacing(5);

  // Participant Information
  addText(`Participant: ${data.firstName} ${data.lastName}`, 12, false);
  addText(`Company: ${data.company}`, 12, false);
  addText(`Analysis Date: ${new Date(data.generatedAt).toLocaleDateString()}`, 12, false);
  addSpacing(10);

  // Executive Summary Section
  doc.setDrawColor(200, 200, 200);
  // doc.rect(margin, yPosition, contentWidth, 60, "S");
  yPosition += 10;

  addText("Executive Summary", 16, true);
  addSpacing(5);

  addText(`Total Opportunities: ${data.analysis.executiveSummary.totalOpportunities}`, 12, false);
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
  addSpacing(5);

  data.analysis.executiveSummary.keyRecommendations.forEach((recommendation, index) => {
    const bulletText = `• ${recommendation}`;
    addText(bulletText, 11, false);
    addSpacing(3);
  });

  addSpacing(15);

  // Top Automation Opportunities
  addText("Top Automation Opportunities", 16, true);
  addSpacing(5);

  const topOpportunities = data.analysis.automationOpportunities
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 5);

  topOpportunities.forEach((opportunity, index) => {
    addText(`${index + 1}. ${opportunity.processName}`, 12, true);
    addText(`   Priority: #${opportunity.priority} | Score: ${opportunity.automationScore}`, 10, false);
    addText(`   Impact: ${opportunity.potentialImpact}`, 10, false);
    addText(`   Effort: ${opportunity.estimatedEffort}`, 10, false);
    
    if (opportunity.recommendedTechnologies.length > 0) {
      const technologies = opportunity.recommendedTechnologies.slice(0, 3).map(t => t.technology).join(", ");
      addText(`   Technologies: ${technologies}`, 10, false);
    }
    
    addSpacing(8);
  });

  // ROI Analysis
  addText("ROI Analysis - Expected Scenario", 16, true);
  addSpacing(5);

  const expectedScenario = data.analysis.roiAnalysis.scenarios.expected;
  
  addText(`Implementation Cost: ${formatCurrency(expectedScenario.implementationCost)}`, 12, false);
  addText(`Payback Period: ${expectedScenario.paybackPeriod} months`, 12, false);
  addText(`Net ROI: ${formatPercentage(expectedScenario.netROI)}`, 12, false);
  addSpacing(5);

  addText("Time Savings:", 12, true);
  addText(`• ${expectedScenario.timeSavings.hoursPerWeek} hours per week`, 11, false);
  addText(`• ${expectedScenario.timeSavings.hoursPerMonth} hours per month`, 11, false);
  addText(`• ${formatCurrency(expectedScenario.timeSavings.costSavingsPerYear)} annual savings`, 11, false);
  addSpacing(5);

  addText("Quality Improvements:", 12, true);
  addText(`• Error Reduction: ${formatPercentage(expectedScenario.qualityImprovement.errorReductionPercentage)}`, 11, false);
  addText(`• Quality Score: ${expectedScenario.qualityImprovement.qualityImprovementScore}/10`, 11, false);
  addSpacing(15);

  // Implementation Roadmap
  addText("Implementation Roadmap", 16, true);
  addSpacing(5);

  data.analysis.implementationRoadmap.phases.forEach((phase, index) => {
    const phaseTitle = getPhaseTitle(phase.phase);
    addText(phaseTitle, 12, true);
    addText(`Timeframe: ${phase.timeframe}`, 11, false);
    addText(`Opportunities: ${phase.opportunities.length}`, 11, false);
    
    if (phase.opportunities.length > 0) {
      const topPhaseOpportunities = phase.opportunities.slice(0, 3);
      topPhaseOpportunities.forEach(opp => {
        addText(`  • ${opp.processName}`, 10, false);
      });
      if (phase.opportunities.length > 3) {
        addText(`  • +${phase.opportunities.length - 3} more opportunities`, 10, false);
      }
    }
    
    addSpacing(8);
  });

  // Risk Assessment
  addText("Risk Assessment", 16, true);
  addSpacing(5);

  const riskAssessment = data.analysis.implementationRoadmap.riskAssessment;
  addText(`Technical Risk: ${riskAssessment.technicalRisk}`, 12, false);
  addText(`Operational Risk: ${riskAssessment.operationalRisk}`, 12, false);
  addText(`Change Management Risk: ${riskAssessment.changeManagementRisk}`, 12, false);
  addText(`Overall Risk: ${riskAssessment.overallRisk}`, 12, true);
  addSpacing(10);

  addText("Key Mitigation Strategies:", 12, true);
  riskAssessment.mitigationStrategies.slice(0, 5).forEach(strategy => {
    addText(`• ${strategy}`, 11, false);
  });

  addSpacing(15);

  // Success Metrics
  addText("Success Metrics & KPIs", 14, true);
  addSpacing(5);

  const successMetrics = data.analysis.implementationRoadmap.successMetrics;
  addText("Key Performance Indicators:", 12, true);
  successMetrics.kpis.slice(0, 5).forEach(kpi => {
    addText(`• ${kpi}`, 11, false);
  });

  addSpacing(10);

  addText("Measurement Methods:", 12, true);
  successMetrics.measurementMethods.slice(0, 5).forEach(method => {
    addText(`• ${method}`, 11, false);
  });

  addSpacing(15);

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(
    "This report is generated by Anix AI's AI Automation Opportunity Finder.",
    pageWidth / 2,
    pageHeight - 20,
    { align: "center" }
  );
  doc.text(
    "For more information, visit www.anixai.com or contact us at +91 932 474 4953",
    pageWidth / 2,
    pageHeight - 15,
    { align: "center" }
  );

  // Convert to buffer for server-side usage
  const pdfOutput = doc.output('arraybuffer');
  return Buffer.from(pdfOutput);
}

function getPhaseTitle(phaseType: string): string {
  switch (phaseType) {
    case 'quick-wins': return 'Quick Wins (0-3 months)';
    case 'medium-term': return 'Medium-term (3-6 months)';
    case 'long-term': return 'Long-term (6-12 months)';
    default: return phaseType;
  }
}