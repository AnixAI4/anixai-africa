import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: {
    id: string;
  };
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = params;

    // Validate ID format
    if (!id || typeof id !== 'string' || id.length < 10) {
      return NextResponse.json(
        { error: "Invalid analysis ID provided" },
        { status: 400 }
      );
    }

    const analysis = await prisma.automationAnalysis.findUnique({
      where: { id },
    });

    if (!analysis) {
      return NextResponse.json(
        { error: "Analysis not found" },
        { status: 404 }
      );
    }

    // Calculate processing time if available
    const processingTime = analysis.processingStartedAt && analysis.processingCompletedAt
      ? Math.round((analysis.processingCompletedAt.getTime() - analysis.processingStartedAt.getTime()) / 1000)
      : null;

    // Return complete analysis data for admin view
    return NextResponse.json({
      id: analysis.id,
      contactInfo: {
        firstName: analysis.firstName,
        lastName: analysis.lastName,
        email: analysis.email,
        company: analysis.company,
        role: analysis.role,
        industry: analysis.industry,
      },
      processData: analysis.processData,
      analysisResults: analysis.analysisResults,
      metadata: {
        status: analysis.status,
        createdAt: analysis.createdAt,
        updatedAt: analysis.updatedAt,
        processingStartedAt: analysis.processingStartedAt,
        processingCompletedAt: analysis.processingCompletedAt,
        processingTimeSeconds: processingTime,
      },
    });
  } catch (error) {
    console.error("Error fetching analysis:", error);
    return NextResponse.json(
      { error: "Failed to fetch analysis" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = params;

    // Validate ID format
    if (!id || typeof id !== 'string' || id.length < 10) {
      return NextResponse.json(
        { error: "Invalid analysis ID provided" },
        { status: 400 }
      );
    }

    // Check if analysis exists
    const existingAnalysis = await prisma.automationAnalysis.findUnique({
      where: { id },
      select: { id: true, firstName: true, lastName: true, company: true },
    });

    if (!existingAnalysis) {
      return NextResponse.json(
        { error: "Analysis not found" },
        { status: 404 }
      );
    }

    // Delete the analysis
    await prisma.automationAnalysis.delete({
      where: { id },
    });

    console.log(`Analysis ${id} deleted successfully`);

    return NextResponse.json({
      success: true,
      message: `Analysis for ${existingAnalysis.firstName} ${existingAnalysis.lastName} from ${existingAnalysis.company} has been deleted successfully.`,
      deletedAnalysis: {
        id: existingAnalysis.id,
        name: `${existingAnalysis.firstName} ${existingAnalysis.lastName}`,
        company: existingAnalysis.company,
      },
    });
  } catch (error) {
    console.error("Error deleting analysis:", error);
    
    // Handle specific database errors
    if (error instanceof Error) {
      if (error.message.includes('Foreign key constraint')) {
        return NextResponse.json(
          { error: "Cannot delete analysis due to related data. Please contact support." },
          { status: 409 }
        );
      }
    }
    
    return NextResponse.json(
      { error: "Failed to delete analysis" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = params;
    const body = await request.json();

    // Validate ID format
    if (!id || typeof id !== 'string' || id.length < 10) {
      return NextResponse.json(
        { error: "Invalid analysis ID provided" },
        { status: 400 }
      );
    }

    // Check if analysis exists
    const existingAnalysis = await prisma.automationAnalysis.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existingAnalysis) {
      return NextResponse.json(
        { error: "Analysis not found" },
        { status: 404 }
      );
    }

    // Validate update data
    const allowedUpdates = ['status'];
    const updates: any = {};

    for (const key of allowedUpdates) {
      if (body[key] !== undefined) {
        updates[key] = body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid updates provided" },
        { status: 400 }
      );
    }

    // Validate status values
    if (updates.status && !['processing', 'completed', 'failed'].includes(updates.status)) {
      return NextResponse.json(
        { error: "Invalid status value. Must be 'processing', 'completed', or 'failed'" },
        { status: 400 }
      );
    }

    // Update the analysis
    const updatedAnalysis = await prisma.automationAnalysis.update({
      where: { id },
      data: {
        ...updates,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        status: true,
        updatedAt: true,
        firstName: true,
        lastName: true,
        company: true,
      },
    });

    console.log(`Analysis ${id} updated successfully:`, updates);

    return NextResponse.json({
      success: true,
      message: `Analysis updated successfully.`,
      updatedAnalysis: {
        id: updatedAnalysis.id,
        name: `${updatedAnalysis.firstName} ${updatedAnalysis.lastName}`,
        company: updatedAnalysis.company,
        status: updatedAnalysis.status,
        updatedAt: updatedAnalysis.updatedAt,
      },
      changes: updates,
    });
  } catch (error) {
    console.error("Error updating analysis:", error);
    return NextResponse.json(
      { error: "Failed to update analysis" },
      { status: 500 }
    );
  }
}