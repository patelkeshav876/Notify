import { NextRequest, NextResponse } from "next/server";
import { sendPushBroadcast } from "@/lib/pushServer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, body: msgBody, url, tag } = body;

    if (!title || !msgBody) {
      return NextResponse.json(
        { error: "title and body are required" },
        { status: 400 }
      );
    }

    const result = await sendPushBroadcast({
      title,
      body: msgBody,
      url: url || "/",
      tag: tag || "jalgriha-alert",
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to send push" },
      { status: 500 }
    );
  }
}
