import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSegmentContent } from "@/lib/cybersecurity-assessment/scoring";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const submission = await prisma.cybersecurityAssessmentSubmission.findUnique({
      where: { id },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Assessment not found" },
        { status: 404 }
      );
    }

    const segmentContent = getSegmentContent(submission.segment);

    return NextResponse.json({
      id: submission.id,
      totalScore: submission.totalScore,
      scorePercentage: submission.scorePercentage,
      segment: submission.segment,
      firstName: submission.firstName,
      lastName: submission.lastName,
      company: submission.company,
      createdAt: submission.createdAt,
      segmentContent,
    });
  } catch (error) {
    console.error("Error fetching cybersecurity assessment results:", error);
    return NextResponse.json(
      { error: "Failed to fetch assessment results" },
      { status: 500 }
    );
  }
}
