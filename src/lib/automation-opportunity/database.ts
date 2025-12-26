import { prisma } from '@/lib/prisma';
import type { AutomationOpportunityForm, AutomationAnalysisResult } from '@/types/automation-opportunity';

/**
 * Database utilities for automation opportunity analysis data
 */

export interface AutomationAnalysisData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  industry: string;
  processData: any; // JSON data
  analysisResults: any; // JSON data
  status: string;
  processingStartedAt?: Date | null;
  processingCompletedAt?: Date | null;
}

/**
 * Create a new automation analysis record
 */
export async function createAutomationAnalysis(
  formData: AutomationOpportunityForm,
  processData: any
): Promise<AutomationAnalysisData> {
  return await prisma.automationAnalysis.create({
    data: {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      company: formData.company,
      role: formData.role,
      industry: formData.industry,
      processData: processData,
      analysisResults: {}, // Will be populated later
      status: 'processing',
      processingStartedAt: new Date(),
    },
  });
}

/**
 * Update automation analysis with results
 */
export async function updateAutomationAnalysisResults(
  id: string,
  analysisResults: AutomationAnalysisResult
): Promise<AutomationAnalysisData> {
  return await prisma.automationAnalysis.update({
    where: { id },
    data: {
      analysisResults: analysisResults as any, // Cast to any for JSON storage
      status: 'completed',
      processingCompletedAt: new Date(),
    },
  });
}

/**
 * Update automation analysis status
 */
export async function updateAutomationAnalysisStatus(
  id: string,
  status: 'processing' | 'completed' | 'failed'
): Promise<AutomationAnalysisData> {
  const updateData: any = { status };
  
  if (status === 'completed') {
    updateData.processingCompletedAt = new Date();
  }
  
  return await prisma.automationAnalysis.update({
    where: { id },
    data: updateData,
  });
}

/**
 * Get automation analysis by ID
 */
export async function getAutomationAnalysisById(
  id: string
): Promise<AutomationAnalysisData | null> {
  return await prisma.automationAnalysis.findUnique({
    where: { id },
  });
}

/**
 * Get all automation analyses (for admin)
 */
export async function getAllAutomationAnalyses(
  page: number = 1,
  limit: number = 50
): Promise<{
  analyses: AutomationAnalysisData[];
  total: number;
  totalPages: number;
}> {
  const skip = (page - 1) * limit;
  
  const [analyses, total] = await Promise.all([
    prisma.automationAnalysis.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.automationAnalysis.count(),
  ]);

  return {
    analyses,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Get automation analyses by email
 */
export async function getAutomationAnalysesByEmail(
  email: string
): Promise<AutomationAnalysisData[]> {
  return await prisma.automationAnalysis.findMany({
    where: { email },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Get automation analyses by status
 */
export async function getAutomationAnalysesByStatus(
  status: 'processing' | 'completed' | 'failed'
): Promise<AutomationAnalysisData[]> {
  return await prisma.automationAnalysis.findMany({
    where: { status },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Delete automation analysis by ID
 */
export async function deleteAutomationAnalysis(id: string): Promise<void> {
  await prisma.automationAnalysis.delete({
    where: { id },
  });
}

/**
 * Get automation analysis statistics
 */
export async function getAutomationAnalysisStats(): Promise<{
  total: number;
  processing: number;
  completed: number;
  failed: number;
  recentSubmissions: number; // Last 7 days
}> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [total, processing, completed, failed, recentSubmissions] = await Promise.all([
    prisma.automationAnalysis.count(),
    prisma.automationAnalysis.count({ where: { status: 'processing' } }),
    prisma.automationAnalysis.count({ where: { status: 'completed' } }),
    prisma.automationAnalysis.count({ where: { status: 'failed' } }),
    prisma.automationAnalysis.count({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    }),
  ]);

  return {
    total,
    processing,
    completed,
    failed,
    recentSubmissions,
  };
}

/**
 * Search automation analyses by company or industry
 */
export async function searchAutomationAnalyses(
  searchTerm: string,
  page: number = 1,
  limit: number = 50
): Promise<{
  analyses: AutomationAnalysisData[];
  total: number;
  totalPages: number;
}> {
  const skip = (page - 1) * limit;
  
  const whereClause = {
    OR: [
      { company: { contains: searchTerm, mode: 'insensitive' as const } },
      { industry: { contains: searchTerm, mode: 'insensitive' as const } },
      { firstName: { contains: searchTerm, mode: 'insensitive' as const } },
      { lastName: { contains: searchTerm, mode: 'insensitive' as const } },
      { email: { contains: searchTerm, mode: 'insensitive' as const } },
    ],
  };

  const [analyses, total] = await Promise.all([
    prisma.automationAnalysis.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.automationAnalysis.count({ where: whereClause }),
  ]);

  return {
    analyses,
    total,
    totalPages: Math.ceil(total / limit),
  };
}