import { getApps, getApp, initializeApp } from "firebase/app";
import { getMessaging, getToken, deleteToken, isSupported, onMessage, MessagePayload } from "firebase/messaging";
import axiosInstance from "@/lib/axios";

const STORAGE_KEY = "ep_customer_fcm_token";

const getFirebaseConfig = () => ({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyB0fsdU-KIpSmrJT5PHQEib86v1HABh30M",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "empire-plaza.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "empire-plaza",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "empire-plaza.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "575047972302",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:575047972302:web:776ffea7bb63496614e79f",
});

export const getStoredCustomerFcmToken = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const clearStoredCustomerFcmToken = (): void => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {}
};

export const isCustomerPushSupported = async (): Promise<boolean> => {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
    return false;
  }
  try {
    return await isSupported();
  } catch {
    return false;
  }
};

/**
 * Opt-in flow: call strictly from a user action (button click).
 * Requests notification permission, registers the service worker, retrieves an FCM token,
 * and saves it to the backend for the authenticated customer.
 */
export const enableCustomerPushNotifications = async (): Promise<{
  ok: boolean;
  message: string;
}> => {
  if (!(await isCustomerPushSupported())) {
    return { ok: false, message: "Push notifications are not supported on this browser." };
  }

  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!vapidKey) {
    return { ok: false, message: "Push notifications are not configured yet." };
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return { ok: false, message: "Notification permission was denied." };
  }

  try {
    const app = !getApps().length ? initializeApp(getFirebaseConfig()) : getApp();
    const messaging = getMessaging(app);
    const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    await navigator.serviceWorker.ready;

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });

    if (!token) {
      return { ok: false, message: "Could not obtain a notification token." };
    }

    await axiosInstance.post("/accounts/fcm-token", {
      token,
      app: "customer",
      platform: "web",
    });

    try {
      window.localStorage.setItem(STORAGE_KEY, token);
    } catch {}

    return { ok: true, message: "Order alerts enabled." };
  } catch (err) {
    console.warn("Failed to enable customer push notifications:", err);
    return { ok: false, message: "Could not enable order alerts right now." };
  }
};

/**
 * Removes the current device's FCM token from both the backend and Firebase Messaging.
 */
export const disableCustomerPushNotifications = async (): Promise<void> => {
  const token = getStoredCustomerFcmToken();
  if (!token) return;

  try {
    await axiosInstance.delete("/accounts/fcm-token", { data: { token } });
  } catch {}

  try {
    if (await isCustomerPushSupported()) {
      const app = !getApps().length ? initializeApp(getFirebaseConfig()) : getApp();
      const messaging = getMessaging(app);
      await deleteToken(messaging);
    }
  } catch {}

  clearStoredCustomerFcmToken();
};

/**
 * Optional foreground listener so open tabs can react cleanly without duplicate alerts.
 */
export const subscribeForegroundCustomerPush = async (
  handler: (payload: MessagePayload) => void
): Promise<(() => void) | null> => {
  if (!(await isCustomerPushSupported())) return null;
  if (!process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY) return null;
  try {
    const app = !getApps().length ? initializeApp(getFirebaseConfig()) : getApp();
    const messaging = getMessaging(app);
    return onMessage(messaging, handler);
  } catch {
    return null;
  }
};
