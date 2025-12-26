import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const industry = searchParams.get("industry");
    const role = searchParams.get("role");
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy") || "date";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (status) {
      where.status = status;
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

    // Build orderBy clause
    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "status") {
      orderBy = { status: sortOrder };
    } else if (sortBy === "company") {
      orderBy = { company: sortOrder };
    } else if (sortBy === "industry") {
      orderBy = { industry: sortOrder };
    } else {
      orderBy = { createdAt: sortOrder };
    }

    // Get analyses and total count
    const [analyses, total] = await Promise.all([
      prisma.automationAnalysis.findMany({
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
          status: true,
          createdAt: true,
          updatedAt: true,
          processingStartedAt: true,
          processingCompletedAt: true,
          processData: true, // Include process data for summary info
        },
      }),
      prisma.automationAnalysis.count({ where }),
    ]);

    // Enhance analyses with summary information
    const enhancedAnalyses = analyses.map(analysis => {
      const processData = analysis.processData as any;
      const processingTime = analysis.processingStartedAt && analysis.processingCompletedAt
        ? Math.round((analysis.processingCompletedAt.getTime() - analysis.processingStartedAt.getTime()) / 1000)
        : null;

      return {
        id: analysis.id,
        firstName: analysis.firstName,
        lastName: analysis.lastName,
        email: analysis.email,
        company: analysis.company,
        role: analysis.role,
        industry: analysis.industry,
        status: analysis.status,
        createdAt: analysis.createdAt,
        updatedAt: analysis.updatedAt,
        processingStartedAt: analysis.processingStartedAt,
        processingCompletedAt: analysis.processingCompletedAt,
        processingTimeSeconds: processingTime,
        // Summary information from process data
        processName: processData?.processName || "Unknown Process",
        processOwner: processData?.processOwner || "Unknown Owner",
        processVolume: processData?.volumes ? 
          `${processData.volumes.volume} ${processData.volumes.unit} ${processData.volumes.frequency}` : 
          "Unknown Volume",
        budgetRange: processData?.budgetRange ? 
          `${processData.budgetRange.currency} ${processData.budgetRange.min} - ${processData.budgetRange.max}` : 
          "Unknown Budget",
        stepsCount: processData?.steps?.length || 0,
        systemsCount: processData?.systemsUsed?.length || 0,
        painPointsCount: processData?.painPoints?.length || 0,
      };
    });

    return NextResponse.json({
      analyses: enhancedAnalyses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary: {
        totalAnalyses: total,
        statusBreakdown: await getStatusBreakdown(where),
        industryBreakdown: await getIndustryBreakdown(where),
        recentActivity: await getRecentActivity(),
      },
    });
  } catch (error) {
    console.error("Error fetching automation analyses:", error);
    return NextResponse.json(
      { error: "Failed to fetch automation analyses" },
      { status: 500 }
    );
  }
}

/**
 * Get status breakdown for dashboard
 */
async function getStatusBreakdown(baseWhere: any) {
  try {
    const statusCounts = await prisma.automationAnalysis.groupBy({
      by: ['status'],
      where: baseWhere,
      _count: {
        status: true,
      },
    });

    return statusCounts.reduce((acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    }, {} as Record<string, number>);
  } catch (error) {
    console.error("Error getting status breakdown:", error);
    return {};
  }
}

/**
 * Get industry breakdown for dashboard
 */
async function getIndustryBreakdown(baseWhere: any) {
  try {
    const industryCounts = await prisma.automationAnalysis.groupBy({
      by: ['industry'],
      where: baseWhere,
      _count: {
        industry: true,
      },
      orderBy: {
        _count: {
          industry: 'desc',
        },
      },
      take: 10, // Top 10 industries
    });

    return industryCounts.map(item => ({
      industry: item.industry,
      count: item._count.industry,
    }));
  } catch (error) {
    console.error("Error getting industry breakdown:", error);
    return [];
  }
}

/**
 * Get recent activity for dashboard
 */
async function getRecentActivity() {
  try {
    const recentAnalyses = await prisma.automationAnalysis.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        company: true,
        status: true,
        createdAt: true,
        processData: true,
      },
    });

    return recentAnalyses.map(analysis => {
      const processData = analysis.processData as any;
      return {
        id: analysis.id,
        name: `${analysis.firstName} ${analysis.lastName}`,
        company: analysis.company,
        processName: processData?.processName || "Unknown Process",
        status: analysis.status,
        createdAt: analysis.createdAt,
      };
    });
  } catch (error) {
    console.error("Error getting recent activity:", error);
    return [];
  }
}