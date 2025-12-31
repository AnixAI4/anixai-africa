import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AutomationAnalysisResultSchema } from "@/types/automation-opportunity";

// Simple in-memory cache for results (use Redis in production)
const resultsCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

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
    const { id } = await params;

    // Validate ID format
    if (!id || typeof id !== 'string' || id.length < 10) {
      return NextResponse.json(
        { error: "Invalid analysis ID provided" },
        { status: 400 }
      );
    }

    // Check cache first
    const cached = resultsCache.get(id);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log(`Serving cached result for analysis ${id}`);
      return NextResponse.json(cached.data);
    }

    // Fetch from database
    const submission = await prisma.automationAnalysis.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        analysisResults: true,
        processingStartedAt: true,
        processingCompletedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Analysis not found" },
        { status: 404 }
      );
    }

    // Handle different status cases
    switch (submission.status) {
      case "processing":
        const processingResponse = {
          status: "processing" as const,
          message: "Analysis is still in progress. Please check back in a few minutes.",
          estimatedCompletionTime: getEstimatedCompletionTime(submission.processingStartedAt),
          generatedAt: submission.createdAt.toISOString(),
        };
        
        // Cache processing status for shorter time
        resultsCache.set(id, { 
          data: processingResponse, 
          timestamp: Date.now() - (CACHE_TTL - 60000) // Cache for 1 minute only
        });
        
        return NextResponse.json(processingResponse);

      case "failed":
        const failedResponse = {
          status: "failed" as const,
          error: "Analysis failed to complete. Please try submitting again.",
          details: submission.analysisResults?.error || "Unknown error occurred",
          generatedAt: submission.createdAt.toISOString(),
        };
        
        return NextResponse.json(failedResponse, { status: 500 });

      case "completed":
        if (!submission.analysisResults) {
          return NextResponse.json(
            { error: "Analysis completed but results are missing" },
            { status: 500 }
          );
        }

        // Validate and format analysis results
        let analysisResults;
        try {
          analysisResults = AutomationAnalysisResultSchema.parse(submission.analysisResults);
        } catch (validationError) {
          console.error(`Invalid analysis results for ${id}:`, validationError);
          
          // Return raw results with warning if validation fails
          analysisResults = {
            ...submission.analysisResults,
            id: submission.id,
            status: "completed" as const,
            generatedAt: submission.processingCompletedAt?.toISOString() || submission.updatedAt.toISOString(),
          };
        }

        // Optimize response by removing unnecessary data for performance
        const optimizedResults = optimizeAnalysisResults(analysisResults);
        
        const completedResponse = {
          id: submission.id,
          analysis: optimizedResults,
          generatedAt: submission.processingCompletedAt?.toISOString() || submission.updatedAt.toISOString(),
          status: "completed" as const,
          processingTime: calculateProcessingTime(submission.processingStartedAt, submission.processingCompletedAt),
        };

        // Cache completed results
        resultsCache.set(id, { 
          data: completedResponse, 
          timestamp: Date.now() 
        });

        return NextResponse.json(completedResponse);

      default:
        return NextResponse.json(
          { error: "Unknown analysis status" },
          { status: 500 }
        );
    }

  } catch (error) {
    console.error("Error retrieving analysis results:", error);
    
    // Provide different error messages based on error type
    if (error instanceof Error) {
      if (error.message.includes('connect') || error.message.includes('timeout')) {
        return NextResponse.json(
          { error: "Database connection issue. Please try again in a moment." },
          { status: 503 }
        );
      }
    }
    
    return NextResponse.json(
      { error: "Failed to retrieve analysis results. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * Calculate estimated completion time for processing analyses
 */
function getEstimatedCompletionTime(processingStartedAt: Date | null): string {
  if (!processingStartedAt) {
    return "2-3 minutes";
  }
  
  const elapsedMinutes = Math.floor((Date.now() - processingStartedAt.getTime()) / (1000 * 60));
  const remainingMinutes = Math.max(3 - elapsedMinutes, 1); // Assume 3 minutes total processing time
  
  if (remainingMinutes <= 1) {
    return "Less than 1 minute";
  } else {
    return `${remainingMinutes} minutes`;
  }
}

/**
 * Calculate total processing time
 */
function calculateProcessingTime(
  startTime: Date | null, 
  endTime: Date | null
): string {
  if (!startTime || !endTime) {
    return "Unknown";
  }
  
  const durationMs = endTime.getTime() - startTime.getTime();
  const durationMinutes = Math.floor(durationMs / (1000 * 60));
  const durationSeconds = Math.floor((durationMs % (1000 * 60)) / 1000);
  
  if (durationMinutes > 0) {
    return `${durationMinutes}m ${durationSeconds}s`;
  } else {
    return `${durationSeconds}s`;
  }
}

/**
 * Optimize analysis results for response performance
 * Remove or truncate large fields that aren't immediately needed
 */
function optimizeAnalysisResults(results: any): any {
  // Create a deep copy to avoid modifying the original
  const optimized = JSON.parse(JSON.stringify(results));
  
  // Truncate long text fields for initial load (full data available on demand)
  if (optimized.implementationRoadmap?.changeManagement?.trainingRequirements) {
    optimized.implementationRoadmap.changeManagement.trainingRequirements = 
      optimized.implementationRoadmap.changeManagement.trainingRequirements.slice(0, 5);
  }
  
  if (optimized.implementationRoadmap?.changeManagement?.communicationStrategy) {
    optimized.implementationRoadmap.changeManagement.communicationStrategy = 
      optimized.implementationRoadmap.changeManagement.communicationStrategy.slice(0, 5);
  }
  
  // Limit the number of vendor recommendations for initial load
  if (optimized.implementationRoadmap?.vendorRecommendations) {
    optimized.implementationRoadmap.vendorRecommendations = 
      optimized.implementationRoadmap.vendorRecommendations.slice(0, 10);
  }
  
  // Truncate very long assumption lists
  if (optimized.roiAnalysis?.scenarios) {
    Object.keys(optimized.roiAnalysis.scenarios).forEach(scenarioKey => {
      const scenario = optimized.roiAnalysis.scenarios[scenarioKey];
      if (scenario.assumptions && scenario.assumptions.length > 8) {
        scenario.assumptions = scenario.assumptions.slice(0, 8);
        scenario.assumptions.push("... and additional assumptions");
      }
    });
  }
  
  return optimized;
}

/**
 * Clear expired cache entries periodically
 */
function cleanupCache() {
  const now = Date.now();
  for (const [key, value] of resultsCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      resultsCache.delete(key);
    }
  }
}

// Run cache cleanup every 10 minutes
setInterval(cleanupCache, 10 * 60 * 1000);