import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

export type ServerUserRole = "developer" | "admin" | "user";

export interface VerifiedActor {
  userId: string;
  email: string;
  name: string;
  role: ServerUserRole;
  propertyId: string | null;
}

export const DEVELOPER_EMAIL = "patelkeshav876@gmail.com";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";
  if (!url || !key || url.includes("your-project-id")) return null;
  return createClient(url, key);
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    process.env.FIREBASE_SERVICE_ACCOUNT ||
    `${process.env.NEXT_PUBLIC_SUPABASE_URL || "jalgriha"}:${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "secret"}`
  );
}

export function signSessionToken(actor: VerifiedActor): string {
  const payload = {
    ...actor,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `jg.${encoded}.${sig}`;
}

export function verifySignedToken(token: string): VerifiedActor | null {
  if (!token.startsWith("jg.")) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8"));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return {
      userId: String(parsed.userId || ""),
      email: String(parsed.email || "").toLowerCase(),
      name: String(parsed.name || ""),
      role: parsed.role as ServerUserRole,
      propertyId: parsed.propertyId ?? null,
    };
  } catch {
    return null;
  }
}

export async function verifyAuthRequest(req: NextRequest): Promise<VerifiedActor | null> {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return null;

  const sb = getServerSupabase();

  // 1. Verify HMAC-signed JalGriha session token and re-check DB role if available
  const signed = verifySignedToken(token);
  if (signed) {
    if (sb && signed.email) {
      try {
        const { data } = await sb
          .from("app_users")
          .select("id, name, email, role, property_id")
          .eq("email", signed.email)
          .maybeSingle();
        if (data) {
          return {
            userId: data.id,
            email: data.email,
            name: data.name,
            role:
              data.email.toLowerCase() === DEVELOPER_EMAIL
                ? "developer"
                : (data.role as ServerUserRole),
            propertyId:
              data.email.toLowerCase() === DEVELOPER_EMAIL ? null : data.property_id,
          };
        }
      } catch {
        // Fallback to verified HMAC claims
      }
    }
    return signed;
  }

  // 2. Verify Supabase OAuth JWT directly via Supabase Auth
  if (sb) {
    try {
      const { data: authData, error } = await sb.auth.getUser(token);
      if (error || !authData?.user?.email) return null;
      const email = authData.user.email.trim().toLowerCase();
      if (email === DEVELOPER_EMAIL) {
        return {
          userId: "u-dev",
          email,
          name: (authData.user.user_metadata?.full_name as string) || "Developer",
          role: "developer",
          propertyId: null,
        };
      }
      const { data: row } = await sb
        .from("app_users")
        .select("id, name, email, role, property_id")
        .eq("email", email)
        .maybeSingle();
      if (row) {
        return {
          userId: row.id,
          email: row.email,
          name: row.name,
          role: row.role as ServerUserRole,
          propertyId: row.property_id,
        };
      }
      return {
        userId: `u-g-${authData.user.id.slice(0, 8)}`,
        email,
        name: (authData.user.user_metadata?.full_name as string) || email,
        role: "user",
        propertyId: "default-property",
      };
    } catch {
      return null;
    }
  }

  return null;
}

export function canManageProperty(
  actor: VerifiedActor | null,
  targetPropertyId?: string | null
): boolean {
  if (!actor) return false;
  if (actor.role === "developer") return true;
  if (actor.role === "admin") {
    if (!targetPropertyId || !actor.propertyId) return true;
    return actor.propertyId === targetPropertyId;
  }
  return false;
}
