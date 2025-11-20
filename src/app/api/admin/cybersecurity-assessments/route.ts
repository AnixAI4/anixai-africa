import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const segment = searchParams.get("segment");
    const industry = searchParams.get("industry");
    const role = searchParams.get("role");
    const search = searchParams.get("search");
    const emailSequenceStatus = searchParams.get("emailSequenceStatus");
    const sortBy = searchParams.get("sortBy") || "date";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (segment) {
      where.segment = segment;
    }

    if (industry) {
      where.industry = industry;
    }

    if (role) {
      where.role = role;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
      ];
    }

    // Email sequence status filtering
    if (emailSequenceStatus) {
      if (emailSequenceStatus === "not_started") {
        where.emailSequenceStep = 0;
      } else if (emailSequenceStatus === "in_progress") {
        where.emailSequenceStep = { gt: 0, lt: 5 };
        where.callBooked = false;
      } else if (emailSequenceStatus === "completed") {
        where.emailSequenceStep = 5;
        where.callBooked = false;
      } else if (emailSequenceStatus === "stopped") {
        where.callBooked = true;
      }
    }

    // Build orderBy clause
    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "score") {
      orderBy = { totalScore: sortOrder };
    } else if (sortBy === "segment") {
      orderBy = { segment: sortOrder };
    } else {
      orderBy = { createdAt: sortOrder };
    }

    // Get submissions and total count
    const [submissions, total] = await Promise.all([
      prisma.cybersecurityAssessmentSubmission.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          company: true,
          role: true,
          industry: true,
          totalScore: true,
          scorePercentage: true,
          segment: true,
          createdAt: true,
          callBooked: true,
          emailSequenceStep: true,
          nextEmailDate: true,
          lastEmailSentAt: true,
        },
      }),
      prisma.cybersecurityAssessmentSubmission.count({ where }),
    ]);

    return NextResponse.json({
      submissions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching cybersecurity assessments:", error);
    return NextResponse.json(
      { error: "Failed to fetch cybersecurity assessments" },
      { status: 500 }
    );
  }
}
