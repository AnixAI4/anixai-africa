import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bookCallSchema = z.object({
  assessmentId: z.string().uuid(),
  preferredTime: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = bookCallSchema.parse(body);

    // Update assessment with call booking intent
    await prisma.assessmentSubmission.update({
      where: { id: validatedData.assessmentId },
      data: {
        callBooked: true,
        callBookedAt: new Date(),
      },
    });

    return NextResponse.json({
      message: "Call booking intent recorded successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error recording call booking:", error);
    return NextResponse.json(
      { error: "Failed to record call booking" },
      { status: 500 }
    );
  }
}


