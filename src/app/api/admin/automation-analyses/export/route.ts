import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const industry = searchParams.get("industry");
    const role = searchParams.get("role");
    const format = searchParams.get("format") || "csv"; // Support CSV and JSON export

    // Build where clause (same as GET /api/admin/automation-analyses)
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (industry) {
      where.industry = industry;
    }

    if (role) {
      where.role = role;
    }

    const analyses = await prisma.automationAnalysis.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    if (format === "json") {
      return exportAsJSON(analyses);
    } else {
      return exportAsCSV(analyses);
    }
  } catch (error) {
    console.error("Error exporting automation analyses:", error);
    return NextResponse.json(
      { error: "Failed to export automation analyses" },
      { status: 500 }
    );
  }
}

/**
 * Export analyses as CSV format
 */
function exportAsCSV(analyses: any[]) {
  const headers = [
    "ID",
    "First Name",
    "Last Name",
    "Email",
    "Company",
    "Role",
    "Industry",
    "Status",
    "Process Name",
    "Process Owner",
    "Process Trigger",
    "Process End Outcome",
    "Process Steps Count",
    "Process Volume",
    "Process Frequency",
    "L1 Agents",
    "L2 Agents",
    "Avg Time Per Case",
    "Time Unit",
    "Escalation Rate",
    "Pain Points Count",
    "Systems Used Count",
    "Error Rework Percentage",
    "Constraints Count",
    "Budget Min",
    "Budget Max",
    "Budget Currency",
    "Processing Started At",
    "Processing Completed At",
    "Processing Time (seconds)",
    "Total Opportunities",
    "High Priority Opportunities",
    "Estimated Annual Savings",
    "Recommended Scenario",
    "Conservative ROI",
    "Expected ROI", 
    "Aggressive ROI",
    "Created At",
    "Updated At",
  ];

  const rows = analyses.map((analysis) => {
    const processData = analysis.processData as any;
    const analysisResults = analysis.analysisResults as any;
    
    // Calculate processing time
    const processingTime = analysis.processingStartedAt && analysis.processingCompletedAt
      ? Math.round((analysis.processingCompletedAt.getTime() - analysis.processingStartedAt.getTime()) / 1000)
      : null;

    // Extract ROI data
    const roiAnalysis = analysisResults?.roiAnalysis;
    const executiveSummary = analysisResults?.executiveSummary;

    return [
      analysis.id,
      analysis.firstName,
      analysis.lastName,
      analysis.email,
      analysis.company,
      analysis.role,
      analysis.industry,
      analysis.status,
      processData?.processName || "",
      processData?.processOwner || "",
      processData?.trigger || "",
      processData?.endOutcome || "",
      processData?.steps?.length || 0,
      processData?.volumes?.volume || "",
      processData?.volumes?.frequency || "",
      processData?.peopleInvolved?.l1Agents || "",
      processData?.peopleInvolved?.l2Agents || "",
      processData?.peopleInvolved?.avgTimePerCase || "",
      processData?.peopleInvolved?.timeUnit || "",
      processData?.peopleInvolved?.escalationRate || "",
      processData?.painPoints?.length || 0,
      processData?.systemsUsed?.length || 0,
      processData?.errorReworkPercentage || "",
      processData?.constraints?.length || 0,
      processData?.budgetRange?.min || "",
      processData?.budgetRange?.max || "",
      processData?.budgetRange?.currency || "",
      analysis.processingStartedAt ? analysis.processingStartedAt.toISOString() : "",
      analysis.processingCompletedAt ? analysis.processingCompletedAt.toISOString() : "",
      processingTime || "",
      executiveSummary?.totalOpportunities || "",
      executiveSummary?.highPriorityCount || "",
      executiveSummary?.estimatedAnnualSavings || "",
      roiAnalysis?.recommendedScenario || "",
      roiAnalysis?.scenarios?.conservative?.netROI || "",
      roiAnalysis?.scenarios?.expected?.netROI || "",
      roiAnalysis?.scenarios?.aggressive?.netROI || "",
      analysis.createdAt.toISOString(),
      analysis.updatedAt.toISOString(),
    ];
  });

  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="automation-analyses-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}

/**
 * Export analyses as JSON format (for detailed analysis)
 */
function exportAsJSON(analyses: any[]) {
  // Create a comprehensive JSON export with all data
  const exportData = {
    exportedAt: new Date().toISOString(),
    totalRecords: analyses.length,
    analyses: analyses.map(analysis => ({
      id: analysis.id,
      contactInfo: {
        firstName: analysis.firstName,
        lastName: analysis.lastName,
        email: analysis.email,
        company: analysis.company,
        role: analysis.role,
        industry: analysis.industry,
      },
      processData: analysis.processData,
      analysisResults: analysis.analysisResults,
      metadata: {
        status: analysis.status,
        createdAt: analysis.createdAt,
        updatedAt: analysis.updatedAt,
        processingStartedAt: analysis.processingStartedAt,
        processingCompletedAt: analysis.processingCompletedAt,
        processingTimeSeconds: analysis.processingStartedAt && analysis.processingCompletedAt
          ? Math.round((analysis.processingCompletedAt.getTime() - analysis.processingStartedAt.getTime()) / 1000)
          : null,
      },
    })),
  };

  const jsonString = JSON.stringify(exportData, null, 2);

  return new NextResponse(jsonString, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="automation-analyses-${new Date().toISOString().split("T")[0]}.json"`,
    },
  });
}