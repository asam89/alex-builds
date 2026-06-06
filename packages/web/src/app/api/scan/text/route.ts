import { NextRequest, NextResponse } from "next/server";
import { detect } from "@secureme/core";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { text?: string; enablePii?: boolean };

    if (!body.text || typeof body.text !== "string") {
      return NextResponse.json(
        { error: "Missing required field: text" },
        { status: 400 }
      );
    }

    if (body.text.length > 500_000) {
      return NextResponse.json(
        { error: "Text exceeds maximum length of 500,000 characters" },
        { status: 400 }
      );
    }

    const findings = detect(body.text, {
      source: "manual",
      enablePii: body.enablePii ?? false,
    });

    return NextResponse.json({
      findings,
      count: findings.length,
      scannedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to scan text" },
      { status: 500 }
    );
  }
}
