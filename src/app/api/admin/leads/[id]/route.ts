import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: params.id },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json(lead);
  } catch (error) {
    console.error("Error fetching lead:", error);
    return NextResponse.json(
      { error: "Failed to fetch lead" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    
    const updateData: any = {};
    
    if (body.firstName !== undefined) updateData.firstName = body.firstName;
    if (body.lastName !== undefined) updateData.lastName = body.lastName;
    if (body.email !== undefined) updateData.email = body.email;
    if (body.phone !== undefined) updateData.phone = body.phone || null;
    if (body.company !== undefined) updateData.company = body.company;
    if (body.jobTitle !== undefined) updateData.jobTitle = body.jobTitle || null;
    if (body.industry !== undefined) updateData.industry = body.industry || null;
    if (body.leadSource !== undefined) updateData.leadSource = body.leadSource;
    if (body.leadStatus !== undefined) {
      updateData.leadStatus = body.leadStatus;
      if (body.leadStatus === "CONTACTED") {
        updateData.lastContactedAt = new Date();
      }
      if (body.leadStatus === "WON") {
        updateData.convertedAt = new Date();
      }
    }
    if (body.priority !== undefined) updateData.priority = body.priority;
    if (body.estimatedValue !== undefined) {
      updateData.estimatedValue = body.estimatedValue ? parseFloat(body.estimatedValue) : null;
    }
    if (body.notes !== undefined) updateData.notes = body.notes || null;
    if (body.assignedTo !== undefined) updateData.assignedTo = body.assignedTo || null;
    if (body.nextFollowUpAt !== undefined) {
      updateData.nextFollowUpAt = body.nextFollowUpAt ? new Date(body.nextFollowUpAt) : null;
    }

    const lead = await prisma.lead.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(lead);
  } catch (error) {
    console.error("Error updating lead:", error);
    return NextResponse.json(
      { error: "Failed to update lead" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.lead.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Lead deleted successfully" });
  } catch (error) {
    console.error("Error deleting lead:", error);
    return NextResponse.json(
      { error: "Failed to delete lead" },
      { status: 500 }
    );
  }
}
