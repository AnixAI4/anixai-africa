import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAutomationOpportunityPDF } from "@/lib/automation-opportunity/pdf-generator";
import type { AutomationAnalysisResult } from "@/types/automation-opportunity";

interface RouteParams {
  params: {
    id: string;
  };
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;

    // Validate ID format
    if (!id || typeof id !== 'string' || id.length < 10) {
      return NextResponse.json(
        { error: "Invalid analysis ID provided" },
        { status: 400 }
      );
    }

    // Fetch from database
    const submission = await prisma.automationAnalysis.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        company: true,
        status: true,
        analysisResults: true,
        processingCompletedAt: true,
        createdAt: true,
      },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Analysis not found" },
        { status: 404 }
      );
    }

    if (submission.status !== "completed" || !submission.analysisResults) {
      return NextResponse.json(
        { error: "Analysis not completed or results not available" },
        { status: 400 }
      );
    }

    // Generate PDF
    const analysisData = typeof submission.analysisResults === 'string' 
      ? JSON.parse(submission.analysisResults) 
      : submission.analysisResults;
      
    const pdfBuffer = generateAutomationOpportunityPDF({
      firstName: submission.firstName,
      lastName: submission.lastName,
      company: submission.company,
      analysis: analysisData as AutomationAnalysisResult,
      generatedAt: submission.processingCompletedAt?.toISOString() || submission.createdAt.toISOString(),
    });

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="automation-analysis-${submission.company.replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.pdf"`,
      },
    });

  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF. Please try again." },
      { status: 500 }
    );
  }
}