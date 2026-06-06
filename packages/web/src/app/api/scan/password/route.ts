import { NextRequest, NextResponse } from "next/server";
import { checkPassword } from "@secureme/core";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { password?: string };

    if (!body.password || typeof body.password !== "string") {
      return NextResponse.json(
        { error: "Missing required field: password" },
        { status: 400 }
      );
    }

    const count = await checkPassword(body.password);

    return NextResponse.json({
      compromised: count > 0,
      exposureCount: count,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to check password";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
