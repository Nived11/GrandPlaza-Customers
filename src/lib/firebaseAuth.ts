import {
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithCredential,
  signInWithPhoneNumber,
  ConfirmationResult,
} from "firebase/auth";
import { auth } from "./firebaseClient";
import { markSmsOtpReady, startSmsOtp, stopSmsOtp } from "./smsOtp";

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    firebaseConfirmationResult?: ConfirmationResult;
  }
}

// The Firebase ConfirmationResult only lives in memory, and phones often reload the
// page while the user is in the SMS app. Its verificationId is enough to confirm the
// code, so that is kept in sessionStorage for the OTP screen to survive a reload.
const OTP_SESSION_KEY = "ep_otp_session";
const OTP_SESSION_TTL_MS = 10 * 60 * 1000;

type StoredOtpSession = { verificationId: string; phone: string; at: number };

const tenDigits = (phone: string) => phone.replace(/\D/g, "").slice(-10);

const readOtpSession = (): StoredOtpSession | null => {
  try {
    const stored = JSON.parse(sessionStorage.getItem(OTP_SESSION_KEY) || "null");
    if (!stored?.verificationId || Date.now() - stored.at > OTP_SESSION_TTL_MS) return null;
    return stored as StoredOtpSession;
  } catch {
    return null;
  }
};

/** True if an OTP was sent to this number and can still be entered. */
export const hasOtpSession = (phone: string | null): boolean => {
  if (typeof window === "undefined" || !phone) return false;
  if (window.firebaseConfirmationResult) return true;
  return readOtpSession()?.phone === tenDigits(phone);
};

export const clearOtpSession = () => {
  if (typeof window === "undefined") return;
  window.firebaseConfirmationResult = undefined;
  try {
    sessionStorage.removeItem(OTP_SESSION_KEY);
  } catch {}
};

/**
 * Returns a stable singleton invisible reCAPTCHA verifier.
 */
export const getRecaptchaVerifier = (
  containerId: string = "recaptcha-container"
): RecaptchaVerifier => {
  if (typeof window === "undefined") {
    throw new Error("Window is not defined");
  }

  if (!window.recaptchaVerifier) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.warn(`reCAPTCHA container '#${containerId}' not found in DOM`);
    }

    window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: "invisible",
      callback: () => {
        console.log("reCAPTCHA solved");
      },
      "expired-callback": () => {
        console.warn("reCAPTCHA expired, resetting");
        if (window.recaptchaVerifier) {
          try {
            window.recaptchaVerifier.clear();
          } catch (e) {}
          window.recaptchaVerifier = undefined;
        }
      },
    });
  }

  return window.recaptchaVerifier;
};

/**
 * Sends a real SMS OTP via Firebase to the user's phone number.
 */
export const sendFirebaseOtp = async (
  phoneNumber: string,
  containerId: string = "recaptcha-container"
): Promise<ConfirmationResult> => {
  if (typeof window === "undefined") {
    throw new Error("Window is not defined");
  }

  // Ensure 10-digit clean number with +91 country prefix
  const digits = phoneNumber.replace(/\D/g, "").slice(-10);
  const formattedNumber = `+91${digits}`;

  const verifier = getRecaptchaVerifier(containerId);
  const reception = startSmsOtp(phoneNumber);

  try {
    const confirmation = await signInWithPhoneNumber(
      auth,
      formattedNumber,
      verifier
    );
    window.firebaseConfirmationResult = confirmation;
    try {
      sessionStorage.setItem(
        OTP_SESSION_KEY,
        JSON.stringify({ verificationId: confirmation.verificationId, phone: digits, at: Date.now() })
      );
    } catch {}
    // A fast SMS may arrive before Firebase returns its confirmation session.
    // Only release the code once confirmation can safely use this new session.
    markSmsOtpReady(reception);
    return confirmation;
  } catch (error: any) {
    stopSmsOtp(phoneNumber);
    console.error("Firebase send OTP error details:", error);
    // Reset verifier so subsequent attempts don't fail with stale widget
    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch (e) {}
      window.recaptchaVerifier = undefined;
    }
    throw error;
  }
};

/**
 * Confirms the entered OTP with Firebase and returns the Firebase ID token.
 */
export const confirmFirebaseOtp = async (otpCode: string) => {
  if (typeof window === "undefined") {
    throw new Error("Window is not defined");
  }

  const stored = readOtpSession();
  if (!window.firebaseConfirmationResult && !stored) {
    throw new Error(
      "OTP session expired or not found. Please click 'Resend OTP'."
    );
  }

  const userCredential = window.firebaseConfirmationResult
    ? await window.firebaseConfirmationResult.confirm(otpCode)
    : await signInWithCredential(
        auth,
        PhoneAuthProvider.credential(stored!.verificationId, otpCode)
      );
  const idToken = await userCredential.user.getIdToken(true);

  return {
    user: userCredential.user,
    idToken,
    phoneNumber: userCredential.user.phoneNumber,
  };
};
