import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendSharedAutomationAnalysisEmail } from "@/lib/automation-opportunity/email-templates";
import type { AutomationAnalysisResult } from "@/types/automation-opportunity";

interface RouteParams {
  params: {
    id: string;
  };
}

export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { email, message } = body;

    // Validate inputs
    if (!id || typeof id !== 'string' || id.length < 10) {
      return NextResponse.json(
        { error: "Invalid analysis ID provided" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: "Valid email address is required" },
        { status: 400 }
      );
    }

    // Fetch analysis from database
    const submission = await prisma.automationAnalysis.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        company: true,
        status: true,
        analysisResults: true,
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

    // Parse analysis results
    const analysisData = typeof submission.analysisResults === 'string' 
      ? JSON.parse(submission.analysisResults) 
      : submission.analysisResults;

    // Create submission object for email template
    const submissionForEmail = {
      id: submission.id,
      firstName: submission.firstName,
      lastName: submission.lastName,
      email: submission.email,
      company: submission.company,
      analysis: analysisData as AutomationAnalysisResult,
      createdAt: submission.createdAt.toISOString(),
    };

    // Send email
    await sendSharedAutomationAnalysisEmail(
      submissionForEmail,
      [email],
      message || undefined
    );

    return NextResponse.json({
      success: true,
      message: "Analysis shared successfully"
    });

  } catch (error) {
    console.error("Error sharing analysis:", error);
    
    // Provide specific error messages
    if (error instanceof Error) {
      if (error.message.includes('email') || error.message.includes('SMTP')) {
        return NextResponse.json(
          { error: "Failed to send email. Please check the email address and try again." },
          { status: 500 }
        );
      }
      if (error.message.includes('connect') || error.message.includes('timeout')) {
        return NextResponse.json(
          { error: "Database connection issue. Please try again in a moment." },
          { status: 503 }
        );
      }
    }
    
    return NextResponse.json(
      { error: "Failed to share analysis. Please try again." },
      { status: 500 }
    );
  }
}