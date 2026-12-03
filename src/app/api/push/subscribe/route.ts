import { NextRequest, NextResponse } from "next/server";
import { saveSubscription } from "@/lib/pushServer";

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
      return NextResponse.json({
        success: true,
        subscriberCount: subs.length,
      });
    }

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return NextResponse.json(
        { error: "Invalid push subscription payload" },
        { status: 400 }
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

    return NextResponse.json({
      success: true,
      subscriberCount: subs.length,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to subscribe" },
      { status: 500 }
    );
  }
}
