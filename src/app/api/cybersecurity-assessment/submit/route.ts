import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  calculateScore,
  calculatePercentage,
  determineSegment,
} from "@/lib/cybersecurity-assessment/scoring";
import { sendCybersecurityWelcomeEmail } from "@/lib/cybersecurity-assessment/email-templates";

// Rate limiting map (in-memory, should use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 2;

// Validation schema
const submitSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  company: z.string().min(1),
  role: z.enum([
    "CXO",
    "CTO_CIO",
    "CISO",
    "DIRECTOR",
    "SECURITY_DIRECTOR",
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
    "HEALTHCARE",
    "TECHNOLOGY",
    "OTHER",
  ]),
  q1Score: z.number().min(1).max(4),
  q2Score: z.number().min(1).max(4),
  q3Score: z.number().min(1).max(4),
  q4Score: z.number().min(1).max(4),
  q5Score: z.number().min(1).max(4),
  q6Score: z.number().min(1).max(4),
  q7Score: z.number().min(1).max(4),
  q8Score: z.number().min(1).max(4),
  q9Score: z.number().min(1).max(4),
  q10Score: z.number().min(1).max(4),
  q11Score: z.number().min(1).max(4),
  q12Score: z.number().min(1).max(4),
  q13Score: z.number().min(1).max(4),
  q14Score: z.number().min(1).max(4),
  q15Score: z.number().min(1).max(4),
  openComments: z.string().optional(),
});

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Get IP for rate limiting
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";

    // Check rate limit
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = submitSchema.parse(body);

    // Calculate score and segment
    const totalScore = calculateScore(validatedData);
    const scorePercentage = calculatePercentage(totalScore);
    const segment = determineSegment(totalScore);

    // Save to database
    const submission = await prisma.cybersecurityAssessmentSubmission.create({
      data: {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        email: validatedData.email,
        company: validatedData.company,
        role: validatedData.role,
        industry: validatedData.industry,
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
        q11Score: validatedData.q11Score,
        q12Score: validatedData.q12Score,
        q13Score: validatedData.q13Score,
        q14Score: validatedData.q14Score,
        q15Score: validatedData.q15Score,
        openComments: validatedData.openComments,
        totalScore,
        scorePercentage,
        segment,
        emailSequenceStarted: true,
        emailSequenceStep: 0,
        nextEmailDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day 2
      },
    });

    // Send welcome email asynchronously (don't block response)
    sendCybersecurityWelcomeEmail({
      id: submission.id,
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      email: validatedData.email,
      company: validatedData.company,
      totalScore,
      scorePercentage,
      segment,
    }).catch((error) => {
      console.error("Failed to send welcome email:", error);
    });

    return NextResponse.json({
      id: submission.id,
      totalScore,
      scorePercentage,
      segment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid form data", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit assessment" },
      { status: 500 }
    );
  }
}
