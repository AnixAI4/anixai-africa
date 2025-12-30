import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AutomationOpportunityFormSchema } from "@/types/automation-opportunity";
import { AIAnalysisService } from "@/lib/automation-opportunity/ai-analysis";
import { ROICalculationService } from "@/lib/automation-opportunity/roi-calculation";

// Rate limiting (in-memory for simplicity - use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 2; // 2 submissions per hour per IP

function getRateLimitKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}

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

// Request validation schema
const submissionSchema = z.object({
  formData: AutomationOpportunityFormSchema,
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitKey = getRateLimitKey(request);
    if (!checkRateLimit(rateLimitKey)) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Validate input
    const validatedData = submissionSchema.parse(body);
    const formData = validatedData.formData;

    // Data sanitization - trim string fields and validate arrays
    const sanitizedFormData = {
      ...formData,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      company: formData.company.trim(),
      processName: formData.processName.trim(),
      processOwner: formData.processOwner.trim(),
      trigger: formData.trigger.trim(),
      endOutcome: formData.endOutcome.trim(),
      steps: formData.steps.map(step => step.trim()).filter(step => step.length > 0),
      painPoints: formData.painPoints.map(point => point.trim()).filter(point => point.length > 0),
      systemsUsed: formData.systemsUsed.map(system => system.trim()).filter(system => system.length > 0),
      constraints: formData.constraints.map(constraint => constraint.trim()).filter(constraint => constraint.length > 0),
    };

    // Create initial database record with processing status
    const submission = await prisma.automationAnalysis.create({
      data: {
        firstName: sanitizedFormData.firstName,
        lastName: sanitizedFormData.lastName,
        email: sanitizedFormData.email,
        company: sanitizedFormData.company,
        role: sanitizedFormData.role,
        industry: sanitizedFormData.industry,
        processData: sanitizedFormData,
        analysisResults: null,
        status: "processing",
        processingStartedAt: new Date(),
      },
    });

    // Process AI analysis and ROI calculation asynchronously
    processAnalysisAsync(submission.id, sanitizedFormData).catch((error) => {
      console.error(`Error processing analysis for submission ${submission.id}:`, error);
      // Update status to failed
      prisma.automationAnalysis.update({
        where: { id: submission.id },
        data: { 
          status: "failed",
          processingCompletedAt: new Date(),
        },
      }).catch(console.error);
    });

    return NextResponse.json({
      id: submission.id,
      status: "success",
      message: "Analysis request submitted successfully! Redirecting to results...",
      estimatedTime: "30-60 seconds",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: "Invalid form data", 
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          }))
        },
        { status: 400 }
      );
    }

    console.error("Automation opportunity submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit automation opportunity analysis. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * Process AI analysis and ROI calculation asynchronously
 */
async function processAnalysisAsync(submissionId: string, formData: any) {
  try {
    console.log(`Starting AI analysis for submission ${submissionId}`);
    
    // Initialize AI analysis service
    const aiService = new AIAnalysisService();
    
    // Perform AI analysis
    const analysisResult = await aiService.analyzeAutomationOpportunities(formData);
    
    console.log(`AI analysis completed for submission ${submissionId}`);
    
    // Calculate enhanced ROI analysis
    const enhancedROI = ROICalculationService.calculateROI(
      formData,
      analysisResult.automationOpportunities
    );
    
    // Update analysis result with enhanced ROI
    const finalAnalysisResult = {
      ...analysisResult,
      roiAnalysis: enhancedROI,
    };
    
    console.log(`ROI calculation completed for submission ${submissionId}`);
    
    // Update database with completed analysis
    await prisma.automationAnalysis.update({
      where: { id: submissionId },
      data: {
        analysisResults: finalAnalysisResult,
        status: "completed",
        processingCompletedAt: new Date(),
      },
    });
    
    console.log(`Analysis processing completed successfully for submission ${submissionId}`);
    
  } catch (error) {
    console.error(`Error in async processing for submission ${submissionId}:`, error);
    
    // Update status to failed with error information
    await prisma.automationAnalysis.update({
      where: { id: submissionId },
      data: {
        status: "failed",
        processingCompletedAt: new Date(),
        analysisResults: {
          error: error instanceof Error ? error.message : "Unknown error occurred",
          timestamp: new Date().toISOString(),
        },
      },
    });
    
    throw error; // Re-throw to be caught by the caller
  }
}