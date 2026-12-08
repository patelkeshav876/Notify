// Native Mobile Bridge for Capacitor (Android .apk & iOS)
// Safely falls back to browser Web APIs when running on web.

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
    Plugins?: {
      PushNotifications?: {
        requestPermissions: () => Promise<{ receive: string }>;
        register: () => Promise<void>;
        createChannel?: (channel: {
          id: string;
          name: string;
          description?: string;
          importance?: number;
          visibility?: number;
          sound?: string;
          vibration?: boolean;
        }) => Promise<void>;
        addListener: (event: string, cb: (data: unknown) => void) => void;
      };
      Haptics?: {
        impact: (opts: { style: "LIGHT" | "MEDIUM" | "HEAVY" }) => Promise<void>;
        notification: (opts: { type: "SUCCESS" | "WARNING" | "ERROR" }) => Promise<void>;
      };
    };
  };
}

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export function isNativeApp(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as CapacitorWindow;
  return Boolean(win.Capacitor?.isNativePlatform?.());
}

export async function triggerNativeHaptic(style: "LIGHT" | "MEDIUM" | "HEAVY" = "MEDIUM") {
  if (typeof window === "undefined") return;
  const win = window as CapacitorWindow;
  try {
    if (win.Capacitor?.Plugins?.Haptics) {
      await win.Capacitor.Plugins.Haptics.impact({ style });
      return;
    }
  } catch {}
  if (navigator.vibrate) {
    navigator.vibrate(style === "HEAVY" ? [150, 60, 150] : 80);
  }
}

export async function registerNativePush(
  role: "owner" | "tenant",
  onForegroundPush?: (title: string, body: string) => void
): Promise<{ token?: string; subscriberCount?: number }> {
  const win = window as CapacitorWindow;
  const Push = win.Capacitor?.Plugins?.PushNotifications;

  if (!Push) {
    throw new Error("Native PushNotifications plugin is not available.");
  }

  const permStatus = await Push.requestPermissions();
  if (permStatus.receive !== "granted") {
    throw new Error("Push notification permission denied on device.");
  }

  // Ensure high-importance Android notification channel with sound & vibration
  try {
    if (Push.createChannel) {
      await Push.createChannel({
        id: "jalgriha-alerts",
        name: "JalGriha Motor & Water Alerts",
        description: "Loud alerts when water motor turns ON/OFF or tank is full",
        importance: 5,
        visibility: 1,
        sound: "default",
        vibration: true,
      });
    }
  } catch {}

  return new Promise((resolve, reject) => {
    Push.addListener("registration", async (tokenData: unknown) => {
      const token = (tokenData as { value?: string })?.value;
      if (!token) {
        resolve({});
        return;
      }

      // Send native FCM/APNs token to backend if API_BASE_URL is configured
      try {
        const res = await fetch(`${API_BASE_URL}/api/push/subscribe`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nativeToken: token,
            platform: win.Capacitor?.getPlatform?.() || "android",
            role,
            label: role === "owner" ? "Owner Mobile App" : "Resident Mobile App",
          }),
        });
        const data = await res.json();
        resolve({ token, subscriberCount: data.subscriberCount });
      } catch {
        resolve({ token });
      }
    });

    Push.addListener("registrationError", (err: unknown) => {
      reject(new Error((err as { error?: string })?.error || "FCM registration failed"));
    });

    if (onForegroundPush) {
      Push.addListener("pushNotificationReceived", (notification: unknown) => {
        const n = notification as { title?: string; body?: string };
        onForegroundPush(n.title || "JalGriha Alert", n.body || "");
      });
    }

    Push.register();
  });
}
