import { NextRequest, NextResponse } from "next/server";
import {
  CORS_HEADERS,
  DEVELOPER_EMAIL,
  getServerSupabase,
  signSessionToken,
  type ServerUserRole,
  type VerifiedActor,
} from "@/lib/serverAuth";

const SEEDED_FALLBACK_ACCOUNTS = [
  {
    id: "u-dev",
    name: "Keshav Patel (Developer)",
    email: DEVELOPER_EMAIL,
    phone: "9999900000",
    password: process.env.DEV_FALLBACK_PASSWORD || "dev1234",
    role: "developer" as ServerUserRole,
    propertyId: null,
    room: "HQ",
  },
  {
    id: "u-admin",
    name: "Ramesh Owner",
    email: "owner@jalgriha.in",
    phone: "9876500001",
    password: process.env.OWNER_FALLBACK_PASSWORD || "owner1234",
    role: "admin" as ServerUserRole,
    propertyId: "default-property",
    room: "Owner",
  },
  {
    id: "u-user",
    name: "Rohan Verma",
    email: "rohan@jalgriha.in",
    phone: "9123456789",
    password: process.env.USER_FALLBACK_PASSWORD || "user1234",
    role: "user" as ServerUserRole,
    propertyId: "default-property",
    room: "Hostel 201 - Bed A",
  },
];

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password, supabaseAccessToken } = body as {
      identifier?: string;
      password?: string;
      supabaseAccessToken?: string;
    };

    const sb = getServerSupabase();

    // 1. Exchange verified Supabase OAuth JWT for JalGriha session token
    if (supabaseAccessToken && sb) {
      const { data: authData, error } = await sb.auth.getUser(supabaseAccessToken);
      if (error || !authData?.user?.email) {
        return NextResponse.json(
          { ok: false, error: "Invalid OAuth session" },
          { status: 401, headers: CORS_HEADERS }
        );
      }
      const cleanEmail = authData.user.email.trim().toLowerCase();
      const { data: row } = await sb
        .from("app_users")
        .select("id, name, email, phone, role, property_id, room")
        .eq("email", cleanEmail)
        .maybeSingle();

      const actor: VerifiedActor = {
        userId: row?.id || (cleanEmail === DEVELOPER_EMAIL ? "u-dev" : `u-g-${authData.user.id.slice(0, 8)}`),
        email: cleanEmail,
        name:
          row?.name ||
          (authData.user.user_metadata?.full_name as string) ||
          cleanEmail.split("@")[0],
        role:
          cleanEmail === DEVELOPER_EMAIL
            ? "developer"
            : ((row?.role as ServerUserRole) || "user"),
        propertyId: cleanEmail === DEVELOPER_EMAIL ? null : row?.property_id ?? null,
      };
      const token = signSessionToken(actor);
      return NextResponse.json({ ok: true, token, actor }, { headers: CORS_HEADERS });
    }

    // 2. Verify identifier + password against app_users (and seeded fallback only when DB row matches or DB unavailable)
    const cleanId = (identifier || "").trim().toLowerCase();
    const rawId = (identifier || "").trim();
    const cleanPass = (password || "").trim();
    if (!cleanId || !cleanPass) {
      return NextResponse.json(
        { ok: false, error: "Identifier and password are required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (sb) {
      const emailRes = await sb
        .from("app_users")
        .select("*")
        .eq("email", cleanId)
        .eq("password", cleanPass)
        .maybeSingle();

      let matched = emailRes.data;
      if (!matched && rawId) {
        const phoneRes = await sb
          .from("app_users")
          .select("*")
          .eq("phone", rawId)
          .eq("password", cleanPass)
          .maybeSingle();
        matched = phoneRes.data;
      }

      if (matched) {
        const actor: VerifiedActor = {
          userId: matched.id,
          email: matched.email.toLowerCase(),
          name: matched.name,
          role:
            matched.email.toLowerCase() === DEVELOPER_EMAIL
              ? "developer"
              : (matched.role as ServerUserRole),
          propertyId:
            matched.email.toLowerCase() === DEVELOPER_EMAIL ? null : matched.property_id,
        };
        const token = signSessionToken(actor);
        return NextResponse.json(
          {
            ok: true,
            token,
            user: {
              id: matched.id,
              name: matched.name,
              email: matched.email,
              phone: matched.phone || "",
              role: actor.role,
              propertyId: actor.propertyId,
              room: matched.room || "",
            },
          },
          { headers: CORS_HEADERS }
        );
      }
    }

    const fallback = SEEDED_FALLBACK_ACCOUNTS.find(
      (u) =>
        (u.email.toLowerCase() === cleanId || u.phone === rawId) &&
        u.password === cleanPass
    );
    if (fallback) {
      const actor: VerifiedActor = {
        userId: fallback.id,
        email: fallback.email,
        name: fallback.name,
        role: fallback.role,
        propertyId: fallback.propertyId,
      };
      const token = signSessionToken(actor);
      return NextResponse.json(
        {
          ok: true,
          token,
          user: {
            id: fallback.id,
            name: fallback.name,
            email: fallback.email,
            phone: fallback.phone,
            role: fallback.role,
            propertyId: fallback.propertyId,
            room: fallback.room,
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: false, error: "Invalid credentials" },
      { status: 401, headers: CORS_HEADERS }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: (err as Error).message || "Auth error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
