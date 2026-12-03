import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const VAPID_FILE = path.join(DATA_DIR, "vapid.json");
const SUBS_FILE = path.join(DATA_DIR, "subscriptions.json");
const PROPERTY_FILE = path.join(DATA_DIR, "property.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getWebPush() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require("web-push");
  } catch {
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

export function saveSubscription(sub: StoredSubscription): StoredSubscription[] {
  ensureDataDir();
  const subs = getSubscriptions();
  const exists = subs.findIndex((s) => s.endpoint === sub.endpoint);
  if (exists !== -1) {
    subs[exists] = { ...subs[exists], ...sub };
  } else {
    subs.push(sub);
  }
  fs.writeFileSync(SUBS_FILE, JSON.stringify(subs, null, 2), "utf-8");
  return subs;
}

export async function sendPushBroadcast(payload: {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}) {
  const webpush = getWebPush();
  const keys = getOrCreateVapidKeys();
  if (!webpush || !keys) {
    return { sent: 0, failed: 0, note: "web-push package not installed yet" };
  }

  webpush.setVapidDetails(
    "mailto:owner@jalgriha.local",
    keys.publicKey,
    keys.privateKey
  );

  const subs = getSubscriptions();
  let sent = 0;
  let failed = 0;
  const validSubs: StoredSubscription[] = [];

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, JSON.stringify(payload));
        sent++;
        validSubs.push(sub);
      } catch (err: unknown) {
        failed++;
        const statusCode = (err as { statusCode?: number })?.statusCode;
        // Keep subscription unless it's expired/gone (404 or 410)
        if (statusCode !== 404 && statusCode !== 410) {
          validSubs.push(sub);
        }
      }
    })
  );

  if (validSubs.length !== subs.length) {
    fs.writeFileSync(SUBS_FILE, JSON.stringify(validSubs, null, 2), "utf-8");
  }

  return { sent, failed, total: validSubs.length };
}

// Property Registration Details (Tenant-facing essentials only)
export interface PropertyProfile {
  propertyName: string;
  houseType: string;
  waterSource: string;
  waterTiming: string;
  upiOrPaymentNote: string;
  houseRules: string;
  registeredAt?: string;
}

const DEFAULT_PROPERTY: PropertyProfile = {
  propertyName: "Shanti Niwas & Hostel",
  houseType: "Mixed (Flats + Student Hostel)",
  waterSource: "Shared Borewell + Overhead Tank",
  waterTiming: "7:00 AM & 6:30 PM Daily",
  upiOrPaymentNote: "owner@upi",
  houseRules: "Main gate closes 10:30 PM • Keep common areas clean",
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
