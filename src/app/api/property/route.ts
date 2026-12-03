import { NextRequest, NextResponse } from "next/server";
import { getPropertyProfile, savePropertyProfile } from "@/lib/pushServer";

export async function GET() {
  const profile = getPropertyProfile();
  return NextResponse.json({ success: true, property: profile });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = savePropertyProfile({
      propertyName: body.propertyName || "My Property",
      houseType: body.houseType || "Apartment / Flats",
      waterSource: body.waterSource || "Overhead Tank",
      waterTiming: body.waterTiming || "Morning & Evening",
      upiOrPaymentNote: body.upiOrPaymentNote || "",
      houseRules: body.houseRules || "",
    });
    return NextResponse.json({ success: true, property: saved });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to save property" },
      { status: 500 }
    );
  }
}
