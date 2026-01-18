import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // Test if Lead model exists
    const leadModelExists = typeof prisma.lead !== 'undefined';
    
    if (!leadModelExists) {
      return NextResponse.json({
        error: "Lead model not found in Prisma client",
        suggestion: "Restart your dev server after running 'npx prisma generate'"
      }, { status: 500 });
    }

    // Try to count leads
    const count = await prisma.lead.count();
    
    return NextResponse.json({
      success: true,
      message: "Lead model is working!",
      leadCount: count,
      prismaVersion: require('@prisma/client').Prisma.prismaVersion
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      code: error.code,
      stack: error.stack?.split('\n').slice(0, 5)
    }, { status: 500 });
  }
}
