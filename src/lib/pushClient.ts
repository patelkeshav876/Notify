import { API_BASE_URL, isNativeApp, registerNativePush } from "./nativeApp";

// Client-side Unified Push Helper (Capacitor Native FCM + PWA Web Push)
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function subscribePhoneToPush(
  role: "owner" | "tenant",
  onForegroundPush?: (title: string, body: string) => void
) {
  // 1. Native Android / iOS App (Capacitor)
  if (isNativeApp()) {
    return registerNativePush(role, onForegroundPush);
  }

  // 2. Web / PWA Fallback
  if (
    typeof window === "undefined" ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    throw new Error("Push notifications are not supported in this browser.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Notification permission was denied.");
  }

  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;

  const vapidRes = await fetch(`${API_BASE_URL}/api/push/vapid`);
  const vapidData = await vapidRes.json();

  if (!vapidData.publicKey) {
    throw new Error(vapidData.error || "Push server key unavailable. Run npm install.");
  }

  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidData.publicKey),
    });
  }

  const saveRes = await fetch(`${API_BASE_URL}/api/push/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      subscription: sub.toJSON(),
      role,
      label: role === "owner" ? "Owner Device" : "Resident Phone",
    }),
  });

  return saveRes.json();
}

export async function triggerServerPush(
  title: string,
  body: string,
  tag = "jalgriha-alert"
) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/push/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, url: "/", tag }),
    });
    return await res.json();
  } catch {
    return { sent: 0 };
  }
}
