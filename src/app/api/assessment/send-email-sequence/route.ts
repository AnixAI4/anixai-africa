import { NextRequest, NextResponse } from "next/server";
import { processEmailSequence } from "@/lib/assessment/email-sequence";

/**
 * API endpoint to trigger email sequence processing
 * This can be called by a cron job, webhook, or scheduled task
 * For security, you may want to add authentication/authorization
 */
export async function POST(request: NextRequest) {
  try {
    // Verify the request is from Vercel Cron or has valid authorization
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    
    // Skip auth check if CRON_SECRET is not set (for development)
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await processEmailSequence();

    return NextResponse.json({
      message: "Email sequence processed successfully",
    });
  } catch (error) {
    console.error("Error processing email sequence:", error);
    return NextResponse.json(
      { error: "Failed to process email sequence" },
      { status: 500 }
    );
  }
}

// Also allow GET for easy cron job setup
export async function GET(request: NextRequest) {
  return POST(request);
}


