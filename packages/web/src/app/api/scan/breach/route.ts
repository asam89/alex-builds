import { NextRequest, NextResponse } from "next/server";
import { checkBreaches } from "@secureme/core";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };

    if (!body.email || typeof body.email !== "string") {
      return NextResponse.json(
        { error: "Missing required field: email" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const apiKey = process.env.HIBP_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error: "HIBP API key not configured. Set HIBP_API_KEY environment variable.",
          hint: "Get a key at https://haveibeenpwned.com/API/Key",
        },
        { status: 503 }
      );
    }

    const breaches = await checkBreaches(body.email, apiKey);

    return NextResponse.json({
      email: body.email,
      breaches,
      breachCount: breaches.length,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to check breaches";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
