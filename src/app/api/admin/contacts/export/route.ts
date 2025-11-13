import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const replied = searchParams.get("replied");

  // Build where clause
  const where: any = {};

  if (replied === "true") {
    where.replied = true;
  } else if (replied === "false") {
    where.replied = false;
  }

  const contacts = await prisma.contactSubmission.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  // Convert to CSV
  const headers = [
    "ID",
    "First Name",
    "Last Name",
    "Email",
    "Phone",
    "Company",
    "Interest",
    "AI Journey Stage",
    "Message",
    "Replied",
    "Created At",
  ];

  const rows = contacts.map((contact) => [
    contact.id,
    contact.firstName,
    contact.lastName,
    contact.email,
    contact.phone,
    contact.company,
    contact.interest,
    contact.aiJourneyStage,
    contact.message,
    contact.replied ? "Yes" : "No",
    contact.createdAt.toISOString(),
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
      "Content-Disposition": `attachment; filename="contacts-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
