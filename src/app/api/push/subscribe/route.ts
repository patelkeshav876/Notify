import { NextRequest, NextResponse } from "next/server";
import { saveSubscription } from "@/lib/pushServer";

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
    const { subscription, nativeToken, platform, role, label } = body;

    if (nativeToken) {
      const subs = await saveSubscription({
        endpoint: `native:${platform || "android"}:${nativeToken}`,
        keys: { p256dh: nativeToken, auth: "native-fcm" },
        nativeToken,
        platform: platform || "android",
        role: role || "tenant",
        label: label || "Mobile App",
        subscribedAt: new Date().toISOString(),
      });
      return NextResponse.json(
        {
          success: true,
          subscriberCount: subs.length,
        },
        { headers: CORS_HEADERS }
      );
    }

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return NextResponse.json(
        { error: "Invalid push subscription payload" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const subs = await saveSubscription({
      endpoint: subscription.endpoint,
      keys: subscription.keys,
      platform: "web",
      role: role || "tenant",
      label: label || "Resident Phone",
      subscribedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        subscriberCount: subs.length,
      },
      { headers: CORS_HEADERS }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to subscribe" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
