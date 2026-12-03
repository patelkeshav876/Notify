import { NextRequest, NextResponse } from "next/server";
import { sendPushBroadcast } from "@/lib/pushServer";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: NextRequest) {
  return handleDailyCheck(req);
}

export async function POST(req: NextRequest) {
  return handleDailyCheck(req);
}

async function handleDailyCheck(req: NextRequest) {
  const today = new Date().toISOString().split("T")[0];
  let dueList: Array<{ name: string; room: string; amount: number; reason: string }> = [];

  try {
    // 1. Check tenants passed from client if any
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      if (Array.isArray(body.tenants)) {
        for (const t of body.tenants) {
          if (t.paymentStatus === "Pending") {
            const isRentToday = t.rentDueDate === today;
            const isElecToday = t.electricityDueDate === today;
            if (isRentToday || isElecToday) {
              const total = (t.monthlyRent || 0) + (t.electricityAmount || 0);
              dueList.push({
                name: t.name,
                room: t.room,
                amount: total,
                reason: isRentToday ? "किराया आज Due है" : "बिजली बिल आज Due है",
              });
            }
          }
        }
      }
    }

    // 2. Also query Supabase directly if configured (for Cron Job GET calls)
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
    if (dueList.length === 0 && sbUrl && sbKey && !sbUrl.includes("your-project-id")) {
      const sb = createClient(sbUrl, sbKey);
      const { data } = await sb
        .from("tenants")
        .select("*")
        .eq("payment_status", "Pending");

      if (data) {
        for (const t of data) {
          const isRentToday = t.rent_due_date === today;
          const isElecToday = t.electricity_due_date === today;
          if (isRentToday || isElecToday) {
            const total = (t.monthly_rent || 0) + (t.electricity_amount || 0);
            dueList.push({
              name: t.name,
              room: t.room,
              amount: total,
              reason: isRentToday ? "किराया आज Due है" : "बिजली बिल आज Due है",
            });
          }
        }
      }
    }

    let pushCount = 0;
    for (const item of dueList) {
      const res = await sendPushBroadcast({
        title: `💰 ${item.reason}: ${item.name}`,
        body: `${item.room} — कुल ₹${item.amount.toLocaleString("en-IN")} आज जमा करें।`,
        tag: `due-${today}-${item.name}`,
      });
      pushCount += res.sent || 0;
    }

    return NextResponse.json({
      success: true,
      date: today,
      dueCount: dueList.length,
      dueList,
      pushSent: pushCount,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Daily check failed" },
      { status: 500 }
    );
  }
}
