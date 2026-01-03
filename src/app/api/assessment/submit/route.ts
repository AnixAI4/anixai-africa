import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  calculateScore,
  calculatePercentage,
  determineSegment,
} from "@/lib/assessment/scoring";
import { sendAssessmentWelcomeEmail } from "@/lib/assessment/email-templates";

// Rate limiting removed for development

// Rate limiting functions removed

const submissionSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  company: z.string().min(1),
  role: z.enum([
    "CXO",
    "CTO_CIO",
    "DIRECTOR",
    "HEAD_OF_AI_DIGITAL",
    "ENTERPRISE_ARCHITECT",
    "OTHER",
  ]),
  industry: z.enum([
    "TELECOM",
    "BFSI",
    "MANUFACTURING",
    "EDUCATION",
    "GOVERNMENT",
    "LOGISTICS",
    "OTHER",
  ]),
  marketingConsent: z.boolean(),
  q1Score: z.number().min(1).max(5),
  q2Score: z.number().min(1).max(5),
  q3Score: z.number().min(1).max(5),
  q4Score: z.number().min(1).max(5),
  q5Score: z.number().min(1).max(5),
  q6Score: z.number().min(1).max(5),
  q7Score: z.number().min(1).max(5),
  q8Score: z.number().min(1).max(5),
  q9Score: z.number().min(1).max(5),
  q10Score: z.number().min(1).max(5),
  currentReality: z.enum([
    "JUST_EXPLORING",
    "FEW_PILOTS",
    "SOME_IN_PRODUCTION",
    "CORE_PRODUCTS_PROCESSES",
    "AI_NATIVE",
  ]),
  desiredReality: z.enum([
    "CLEAR_STRATEGY",
    "THREE_TO_FIVE_SOLUTIONS",
    "CENTER_OF_EXCELLENCE",
    "MULTI_AGENT_AUTOMATION",
    "AI_NATIVE_ORGANISATION",
  ]),
  obstacles: z.array(z.string()).min(1),
  preferredSolution: z.enum([
    "SELF_PACED_PLAYBOOKS",
    "EXECUTIVE_WORKSHOPS",
    "HANDS_ON_CONSULTING",
    "END_TO_END_PROGRAMME",
    "NOT_SURE",
  ]),
  openComments: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting removed

    const body = await request.json();

    // Validate input
    const validatedData = submissionSchema.parse(body);

    // Calculate score and segment
    const totalScore = calculateScore(validatedData);
    const scorePercentage = calculatePercentage(totalScore);
    const segment = determineSegment(totalScore);

    // Calculate next email date (2 days from now)
    const nextEmailDate = new Date();
    nextEmailDate.setDate(nextEmailDate.getDate() + 2);

    // Save to database
    const submission = await prisma.assessmentSubmission.create({
      data: {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        email: validatedData.email,
        company: validatedData.company,
        role: validatedData.role,
        industry: validatedData.industry,
        marketingConsent: validatedData.marketingConsent,
        q1Score: validatedData.q1Score,
        q2Score: validatedData.q2Score,
        q3Score: validatedData.q3Score,
        q4Score: validatedData.q4Score,
        q5Score: validatedData.q5Score,
        q6Score: validatedData.q6Score,
        q7Score: validatedData.q7Score,
        q8Score: validatedData.q8Score,
        q9Score: validatedData.q9Score,
        q10Score: validatedData.q10Score,
        currentReality: validatedData.currentReality,
        desiredReality: validatedData.desiredReality,
        obstacles: validatedData.obstacles,
        preferredSolution: validatedData.preferredSolution,
        openComments: validatedData.openComments || null,
        totalScore,
        scorePercentage,
        segment,
        emailSequenceStarted: true,
        emailSequenceStep: 0,
        nextEmailDate,
      },
    });

    // Send welcome email asynchronously (don't block response)
    sendAssessmentWelcomeEmail(submission).catch((error) => {
      console.error("Error sending welcome email:", error);
    });

    return NextResponse.json({
      id: submission.id,
      score: submission.totalScore,
      scorePercentage: submission.scorePercentage,
      segment: submission.segment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid form data", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Assessment submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit assessment. Please try again." },
      { status: 500 }
    );
  }
}
