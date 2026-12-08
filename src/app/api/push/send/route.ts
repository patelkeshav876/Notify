import { NextRequest, NextResponse } from "next/server";
import { sendPushBroadcast } from "@/lib/pushServer";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, body: msgBody, url, tag } = body;

    if (!title || !msgBody) {
      return NextResponse.json(
        { error: "title and body are required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const result = await sendPushBroadcast({
      title,
      body: msgBody,
      url: url || "/",
      tag: tag || "jalgriha-alert",
    });

    return NextResponse.json({ success: true, ...result }, { headers: CORS_HEADERS });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to send push" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
