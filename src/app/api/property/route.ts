import { NextRequest, NextResponse } from "next/server";
import { getPropertyProfile, savePropertyProfile } from "@/lib/pushServer";
import {
  CORS_HEADERS,
  canManageProperty,
  getServerSupabase,
  verifyAuthRequest,
} from "@/lib/serverAuth";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const profile = getPropertyProfile();
  if (!profile.hasFoodFacility) {
    // Do not expose stored menu details when food facility is disabled
    const { messConfig: _hidden, ...rest } = profile;
    return NextResponse.json(
      { success: true, property: { ...rest, hasFoodFacility: false } },
      { headers: CORS_HEADERS }
    );
  }
  return NextResponse.json({ success: true, property: profile }, { headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const actor = await verifyAuthRequest(req);

    if (actor && !canManageProperty(actor, body.propertyId)) {
      return NextResponse.json(
        { error: "Forbidden: Only Developer or assigned Admin can update property settings." },
        { status: 403, headers: CORS_HEADERS }
      );
    }

    const hasFoodFacility = Boolean(body.hasFoodFacility);
    const existing = getPropertyProfile();

    // Validate: only update/store messConfig when food facility is explicitly enabled
    const nextMessConfig =
      hasFoodFacility && body.messConfig && typeof body.messConfig === "object"
        ? {
            breakfast: {
              menu: String(body.messConfig.breakfast?.menu || "").trim(),
              timing: String(body.messConfig.breakfast?.timing || "8:00 AM - 9:30 AM").trim(),
              available: Boolean(body.messConfig.breakfast?.available ?? true),
            },
            lunch: {
              menu: String(body.messConfig.lunch?.menu || "").trim(),
              timing: String(body.messConfig.lunch?.timing || "12:30 PM - 2:30 PM").trim(),
              available: Boolean(body.messConfig.lunch?.available ?? true),
            },
            snacks: {
              menu: String(body.messConfig.snacks?.menu || "").trim(),
              timing: String(body.messConfig.snacks?.timing || "5:00 PM - 6:00 PM").trim(),
              available: Boolean(body.messConfig.snacks?.available ?? false),
            },
            dinner: {
              menu: String(body.messConfig.dinner?.menu || "").trim(),
              timing: String(body.messConfig.dinner?.timing || "8:00 PM - 9:30 PM").trim(),
              available: Boolean(body.messConfig.dinner?.available ?? true),
            },
            foodCharges: Math.max(0, Number(body.messConfig.foodCharges) || 0),
            chargesNote: String(body.messConfig.chargesNote || "").trim(),
          }
        : existing.messConfig;

    const saved = savePropertyProfile({
      propertyName: body.propertyName || "My Property",
      houseType: body.houseType || "Apartment / Flats",
      waterSource: body.waterSource || "Overhead Tank",
      waterTiming: body.waterTiming || "Morning & Evening",
      upiOrPaymentNote: body.upiOrPaymentNote || "",
      houseRules: body.houseRules || "",
      hasFoodFacility,
      messConfig: nextMessConfig,
    });

    // Sync to Supabase if propertyId provided and DB is reachable
    const sb = getServerSupabase();
    if (sb && body.propertyId) {
      await sb.from("properties").upsert({
        id: String(body.propertyId),
        property_name: saved.propertyName,
        house_type: saved.houseType,
        water_source: saved.waterSource,
        water_timing: saved.waterTiming,
        upi_or_payment_note: saved.upiOrPaymentNote,
        house_rules: saved.houseRules,
        has_food_facility: hasFoodFacility,
        updated_at: new Date().toISOString(),
      });

      // Only write mess menu when hasFoodFacility is true; preserve existing data when disabled
      if (hasFoodFacility && nextMessConfig) {
        await sb.from("mess_menu").upsert({
          property_id: String(body.propertyId),
          breakfast: nextMessConfig.breakfast.menu,
          lunch: nextMessConfig.lunch.menu,
          snacks: nextMessConfig.snacks.menu,
          dinner: nextMessConfig.dinner.menu,
          food_charges: nextMessConfig.foodCharges,
          mess_config: nextMessConfig,
          updated_at: new Date().toISOString(),
        });
      }
    }

    const responseProperty = hasFoodFacility
      ? saved
      : { ...saved, messConfig: undefined };

    return NextResponse.json(
      { success: true, property: responseProperty },
      { headers: CORS_HEADERS }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to save property" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
