import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ valid: false }, { status: 401 });
    }

    const decoded = await verifyToken(token);
    
    if (decoded) {
      return NextResponse.json({ valid: true, username: decoded.username });
    } else {
      return NextResponse.json({ valid: false }, { status: 401 });
    }
  } catch (error) {
    console.error("Token verification error:", error);
    return NextResponse.json({ valid: false }, { status: 401 });
  }
}
