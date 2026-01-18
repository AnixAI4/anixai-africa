import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const source = searchParams.get("source");
    const priority = searchParams.get("priority");

    // Build where clause
    const where: any = {};

    if (status) {
      where.leadStatus = status;
    }

    if (source) {
      where.leadSource = source;
    }

    if (priority) {
      where.priority = priority;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    // Generate CSV
    const headers = [
      "ID",
      "First Name",
      "Last Name",
      "Email",
      "Phone",
      "Company",
      "Job Title",
      "Industry",
      "Source",
      "Status",
      "Priority",
      "Estimated Value",
      "Assigned To",
      "Last Contacted",
      "Next Follow Up",
      "Created At",
      "Notes",
    ];

    const rows = leads.map((lead) => [
      lead.id,
      lead.firstName,
      lead.lastName,
      lead.email,
      lead.phone || "",
      lead.company,
      lead.jobTitle || "",
      lead.industry || "",
      lead.leadSource,
      lead.leadStatus,
      lead.priority,
      lead.estimatedValue || "",
      lead.assignedTo || "",
      lead.lastContactedAt ? new Date(lead.lastContactedAt).toISOString() : "",
      lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toISOString() : "",
      new Date(lead.createdAt).toISOString(),
      lead.notes ? `"${lead.notes.replace(/"/g, '""')}"` : "",
    ]);

    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join(
      "\n"
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting leads:", error);
    return NextResponse.json(
      { error: "Failed to export leads" },
      { status: 500 }
    );
  }
}
