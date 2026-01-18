import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // Get counts for all entities
    const [
      totalLeads,
      totalContacts,
      totalAIAssessments,
      totalCyberAssessments,
      totalAutomationAnalyses,
      
      // Recent counts (last 30 days)
      recentLeads,
      recentContacts,
      recentAIAssessments,
      recentCyberAssessments,
      recentAutomationAnalyses,
      
      // Lead statistics
      newLeads,
      qualifiedLeads,
      wonLeads,
      
      // Contact statistics
      repliedContacts,
      pendingContacts,
    ] = await Promise.all([
      // Total counts
      prisma.lead.count(),
      prisma.contactSubmission.count(),
      prisma.assessmentSubmission.count(),
      prisma.cybersecurityAssessmentSubmission.count(),
      prisma.automationAnalysis.count(),
      
      // Recent counts (last 30 days)
      prisma.lead.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.contactSubmission.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.assessmentSubmission.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.cybersecurityAssessmentSubmission.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.automationAnalysis.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      
      // Lead statistics
      prisma.lead.count({ where: { leadStatus: "NEW" } }),
      prisma.lead.count({ where: { leadStatus: "QUALIFIED" } }),
      prisma.lead.count({ where: { leadStatus: "WON" } }),
      
      // Contact statistics
      prisma.contactSubmission.count({ where: { replied: true } }),
      prisma.contactSubmission.count({ where: { replied: false } }),
    ]);

    // Get recent activities (last 10)
    const recentActivities = await Promise.all([
      prisma.lead.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          company: true,
          createdAt: true,
        },
      }),
      prisma.contactSubmission.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          company: true,
          createdAt: true,
        },
      }),
    ]);

    // Calculate conversion rates
    const leadConversionRate = totalLeads > 0 
      ? ((wonLeads / totalLeads) * 100).toFixed(1) 
      : "0.0";
    
    const contactResponseRate = totalContacts > 0
      ? ((repliedContacts / totalContacts) * 100).toFixed(1)
      : "0.0";

    // Get top industries from assessments
    const aiAssessmentsByIndustry = await prisma.assessmentSubmission.groupBy({
      by: ["industry"],
      _count: { industry: true },
      orderBy: { _count: { industry: "desc" } },
      take: 5,
    });

    const cyberAssessmentsByIndustry = await prisma.cybersecurityAssessmentSubmission.groupBy({
      by: ["industry"],
      _count: { industry: true },
      orderBy: { _count: { industry: "desc" } },
      take: 5,
    });

    return NextResponse.json({
      overview: {
        totalLeads,
        totalContacts,
        totalAIAssessments,
        totalCyberAssessments,
        totalAutomationAnalyses,
        totalEntries: totalLeads + totalContacts + totalAIAssessments + totalCyberAssessments + totalAutomationAnalyses,
      },
      recentActivity: {
        leads: recentLeads,
        contacts: recentContacts,
        aiAssessments: recentAIAssessments,
        cyberAssessments: recentCyberAssessments,
        automationAnalyses: recentAutomationAnalyses,
      },
      leadStats: {
        new: newLeads,
        qualified: qualifiedLeads,
        won: wonLeads,
        conversionRate: leadConversionRate,
      },
      contactStats: {
        replied: repliedContacts,
        pending: pendingContacts,
        responseRate: contactResponseRate,
      },
      recentEntries: {
        leads: recentActivities[0],
        contacts: recentActivities[1],
      },
      industryBreakdown: {
        aiAssessments: aiAssessmentsByIndustry,
        cyberAssessments: cyberAssessmentsByIndustry,
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard statistics" },
      { status: 500 }
    );
  }
}
