import { NextResponse } from "next/server";
import { getOrCreateVapidKeys, getAllSubscriptionsCombined } from "@/lib/pushServer";

export async function GET() {
  const keys = getOrCreateVapidKeys();
  const subs = await getAllSubscriptionsCombined();

  if (!keys) {
    return NextResponse.json(
      {
        publicKey: null,
        subscriberCount: subs.length,
        error: "web-push not installed yet. Run npm install.",
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    publicKey: keys.publicKey,
    subscriberCount: subs.length,
  });
}
