import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const segment = searchParams.get("segment");
    const industry = searchParams.get("industry");
    const role = searchParams.get("role");
    const emailSequenceStatus = searchParams.get("emailSequenceStatus");

    // Build where clause (same as GET /api/admin/cybersecurity-assessments)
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

    const submissions = await prisma.cybersecurityAssessmentSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    // Convert to CSV with all 15 question scores
    const headers = [
      "ID",
      "First Name",
      "Last Name",
      "Email",
      "Company",
      "Role",
      "Industry",
      "Q1 Score",
      "Q2 Score",
      "Q3 Score",
      "Q4 Score",
      "Q5 Score",
      "Q6 Score",
      "Q7 Score",
      "Q8 Score",
      "Q9 Score",
      "Q10 Score",
      "Q11 Score",
      "Q12 Score",
      "Q13 Score",
      "Q14 Score",
      "Q15 Score",
      "Total Score",
      "Score %",
      "Segment",
      "Email Sequence Step",
      "Next Email Date",
      "Last Email Sent",
      "Call Booked",
      "Created At",
    ];

    const rows = submissions.map((sub) => [
      sub.id,
      sub.firstName,
      sub.lastName,
      sub.email,
      sub.company,
      sub.role,
      sub.industry,
      sub.q1Score,
      sub.q2Score,
      sub.q3Score,
      sub.q4Score,
      sub.q5Score,
      sub.q6Score,
      sub.q7Score,
      sub.q8Score,
      sub.q9Score,
      sub.q10Score,
      sub.q11Score,
      sub.q12Score,
      sub.q13Score,
      sub.q14Score,
      sub.q15Score,
      sub.totalScore,
      sub.scorePercentage,
      sub.segment,
      sub.emailSequenceStep,
      sub.nextEmailDate ? sub.nextEmailDate.toISOString() : "",
      sub.lastEmailSentAt ? sub.lastEmailSentAt.toISOString() : "",
      sub.callBooked ? "Yes" : "No",
      sub.createdAt.toISOString(),
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="cybersecurity-assessments-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting cybersecurity assessments:", error);
    return NextResponse.json(
      { error: "Failed to export cybersecurity assessments" },
      { status: 500 }
    );
  }
}
