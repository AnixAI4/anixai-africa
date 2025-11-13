import { NextResponse } from "next/server";

export async function POST() {
  try {
    // With JWT in localStorage, logout is handled client-side
    // This endpoint just confirms the action
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin logout error:", error);
    return NextResponse.json(
      { error: "An error occurred" },
      { status: 500 }
    );
  }
}
