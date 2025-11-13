import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
  

    const searchParams = request.nextUrl.searchParams;
    const segment = searchParams.get("segment");
    const industry = searchParams.get("industry");
    const role = searchParams.get("role");

    // Build where clause (same as GET /api/admin/assessments)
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

    const submissions = await prisma.assessmentSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    // Convert to CSV
    const headers = [
      "ID",
      "First Name",
      "Last Name",
      "Email",
      "Company",
      "Role",
      "Industry",
      "Total Score",
      "Score %",
      "Segment",
      "Preferred Solution",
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
      sub.totalScore,
      sub.scorePercentage,
      sub.segment,
      sub.preferredSolution,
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
        "Content-Disposition": `attachment; filename="assessments-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting assessments:", error);
    return NextResponse.json(
      { error: "Failed to export assessments" },
      { status: 500 }
    );
  }
}


