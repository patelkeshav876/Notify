import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const DATA_DIR = path.join(process.cwd(), "data");
const VAPID_FILE = path.join(DATA_DIR, "vapid.json");
const SUBS_FILE = path.join(DATA_DIR, "subscriptions.json");
const PROPERTY_FILE = path.join(DATA_DIR, "property.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !key || url.includes("your-project-id")) return null;
  return createClient(url, key);
}

function getWebPush() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require("web-push");
  } catch {
    return null;
  }
}

function getFirebaseMessaging() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT || "";
  if (!rawJson) return null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const admin = require("firebase-admin");
    if (!admin.apps || admin.apps.length === 0) {
      const serviceAccount = JSON.parse(rawJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    }
    return admin.messaging();
  } catch (err) {
    console.error("[FCM] Init error:", err);
    return null;
  }
}

export interface VapidKeys {
  publicKey: string;
  privateKey: string;
}

export function getOrCreateVapidKeys(): VapidKeys | null {
  ensureDataDir();
  if (fs.existsSync(VAPID_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(VAPID_FILE, "utf-8"));
    } catch {
      // regenerate below
    }
  }

  const webpush = getWebPush();
  if (!webpush) return null;

  const keys = webpush.generateVAPIDKeys();
  fs.writeFileSync(VAPID_FILE, JSON.stringify(keys, null, 2), "utf-8");
  return keys;
}

export interface StoredSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  nativeToken?: string;
  platform?: string;
  role?: "owner" | "tenant";
  label?: string;
  subscribedAt: string;
}

export function getSubscriptions(): StoredSubscription[] {
  ensureDataDir();
  if (!fs.existsSync(SUBS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(SUBS_FILE, "utf-8"));
  } catch {
    return [];
  }
}

export async function getPushDiagnostics() {
  const sb = getServerSupabase();
  let dbOk = false;
  let dbError: string | null = null;
  if (sb) {
    try {
      const { error } = await sb.from("push_subscriptions").select("endpoint").limit(1);
      if (error) {
        dbError = `${error.code || "ERR"}: ${error.message}`;
      } else {
        dbOk = true;
      }
    } catch (e) {
      dbError = (e as Error).message;
    }
  } else {
    dbError = "Supabase env vars not set on server";
  }
  const subs = await getAllSubscriptionsCombined();
  const nativeSubscribers = subs.filter(
    (s) => s.endpoint.startsWith("native:") || Boolean(s.nativeToken)
  ).length;
  const webSubscribers = subs.length - nativeSubscribers;
  return {
    supabaseConfigured: Boolean(sb),
    dbOk,
    dbError,
    subscriberCount: subs.length,
    nativeSubscribers,
    webSubscribers,
  };
}

export async function getAllSubscriptionsCombined(): Promise<StoredSubscription[]> {
  const localSubs = getSubscriptions();
  const map = new Map<string, StoredSubscription>();
  for (const s of localSubs) map.set(s.endpoint, s);

  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb.from("push_subscriptions").select("*");
      if (error) console.error("[PushDB] select error:", error.message);
      if (data) {
        for (const row of data) {
          map.set(row.endpoint, {
            endpoint: row.endpoint,
            keys: row.keys || { p256dh: row.native_token || "", auth: "native-fcm" },
            nativeToken: row.native_token || undefined,
            platform: row.platform || "web",
            role: row.role || "tenant",
            label: row.label || "Resident Phone",
            subscribedAt: row.created_at || new Date().toISOString(),
          });
        }
      }
    } catch {}
  }

  return Array.from(map.values());
}

export async function saveSubscription(
  sub: StoredSubscription
): Promise<StoredSubscription[]> {
  ensureDataDir();
  const subs = getSubscriptions();
  const exists = subs.findIndex((s) => s.endpoint === sub.endpoint);
  if (exists !== -1) {
    subs[exists] = { ...subs[exists], ...sub };
  } else {
    subs.push(sub);
  }
  fs.writeFileSync(SUBS_FILE, JSON.stringify(subs, null, 2), "utf-8");

  // Also persist to Supabase so subscriptions survive Render redeploys
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { error } = await sb.from("push_subscriptions").upsert(
        {
          endpoint: sub.endpoint,
          keys: sub.keys,
          native_token: sub.nativeToken || null,
          platform: sub.platform || "web",
          role: sub.role || "tenant",
          label: sub.label || "Resident Phone",
        },
        { onConflict: "endpoint" }
      );
      if (error) console.error("[PushDB] upsert error:", error.message);
    } catch {}
  }

  return getAllSubscriptionsCombined();
}

export async function sendPushBroadcast(payload: {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}) {
  const allSubs = await getAllSubscriptionsCombined();
  const webSubs = allSubs.filter((s) => !s.endpoint.startsWith("native:") && !s.nativeToken);
  const nativeTokens = Array.from(
    new Set(
      allSubs
        .filter((s) => s.endpoint.startsWith("native:") || Boolean(s.nativeToken))
        .map((s) => s.nativeToken || s.keys?.p256dh)
        .filter(Boolean)
    )
  );

  let sent = 0;
  let failed = 0;

  // 1. Send Web Push (Chrome / Safari PWA)
  const webpush = getWebPush();
  const keys = getOrCreateVapidKeys();
  if (webpush && keys && webSubs.length > 0) {
    webpush.setVapidDetails(
      "mailto:owner@jalgriha.local",
      keys.publicKey,
      keys.privateKey
    );

    const validLocal: StoredSubscription[] = [];
    await Promise.all(
      webSubs.map(async (sub) => {
        try {
          await webpush.sendNotification(sub, JSON.stringify(payload));
          sent++;
          validLocal.push(sub);
        } catch (err: unknown) {
          failed++;
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode !== 404 && statusCode !== 410) {
            validLocal.push(sub);
          }
        }
      })
    );
  }

  // 2. Send Native FCM Push (Android .apk & iOS via Firebase Admin)
  const messaging = getFirebaseMessaging();
  if (messaging && nativeTokens.length > 0) {
    try {
      const fcmRes = await messaging.sendEachForMulticast({
        tokens: nativeTokens,
        notification: {
          title: payload.title,
          body: payload.body,
        },
        data: {
          url: payload.url || "/",
          tag: payload.tag || "jalgriha-alert",
        },
        android: {
          priority: "high",
          notification: {
            channelId: "jalgriha-alerts",
            sound: "default",
          },
        },
      });
      sent += fcmRes.successCount || 0;
      failed += fcmRes.failureCount || 0;

      // Prune unregistered / invalid FCM tokens so stale installs don't accumulate
      if (fcmRes.responses && Array.isArray(fcmRes.responses)) {
        const deadTokens: string[] = [];
        fcmRes.responses.forEach((resp: { success?: boolean; error?: { code?: string } }, idx: number) => {
          const code = resp.error?.code;
          if (
            !resp.success &&
            (code === "messaging/registration-token-not-registered" ||
              code === "messaging/invalid-registration-token")
          ) {
            deadTokens.push(nativeTokens[idx]);
          }
        });
        if (deadTokens.length > 0) {
          const currentLocal = getSubscriptions().filter(
            (s) => !s.nativeToken || !deadTokens.includes(s.nativeToken)
          );
          fs.writeFileSync(SUBS_FILE, JSON.stringify(currentLocal, null, 2), "utf-8");
          const sbClean = getServerSupabase();
          if (sbClean) {
            for (const tok of deadTokens) {
              await sbClean.from("push_subscriptions").delete().eq("native_token", tok);
            }
          }
        }
      }
    } catch (err) {
      console.error("[FCM] Multicast send error:", err);
      failed += nativeTokens.length;
    }
  }

  return {
    sent,
    failed,
    webSubscribers: webSubs.length,
    nativeSubscribers: nativeTokens.length,
  };
}

// Property Registration Details (Tenant-facing essentials only)
export interface PropertyProfile {
  propertyName: string;
  houseType: string;
  waterSource: string;
  waterTiming: string;
  upiOrPaymentNote: string;
  houseRules: string;
  hasFoodFacility?: boolean;
  messConfig?: {
    breakfast?: { menu: string; timing: string; available: boolean };
    lunch?: { menu: string; timing: string; available: boolean };
    snacks?: { menu: string; timing: string; available: boolean };
    dinner?: { menu: string; timing: string; available: boolean };
    foodCharges?: number;
    chargesNote?: string;
  };
}

const DEFAULT_PROPERTY: PropertyProfile = {
  propertyName: "Shanti Niwas & Hostel",
  houseType: "Mixed (Flats + Hostel)",
  waterSource: "Shared Borewell + Overhead Tank",
  waterTiming: "7:00 AM & 6:30 PM Daily",
  upiOrPaymentNote: "owner@upi",
  houseRules: "Main gate closes 10:30 PM • Keep common areas clean",
  hasFoodFacility: true,
};

export function getPropertyProfile(): PropertyProfile {
  ensureDataDir();
  if (!fs.existsSync(PROPERTY_FILE)) return DEFAULT_PROPERTY;
  try {
    return JSON.parse(fs.readFileSync(PROPERTY_FILE, "utf-8"));
  } catch {
    return DEFAULT_PROPERTY;
  }
}

export function savePropertyProfile(profile: PropertyProfile): PropertyProfile {
  ensureDataDir();
  const saved = { ...profile, registeredAt: new Date().toISOString() };
  fs.writeFileSync(PROPERTY_FILE, JSON.stringify(saved, null, 2), "utf-8");
  return saved;
}
