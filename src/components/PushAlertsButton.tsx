"use client";

import React, { useEffect, useState } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import {
  disableCustomerPushNotifications,
  enableCustomerPushNotifications,
  getStoredCustomerFcmToken,
} from "@/lib/fcmClient";

export default function PushAlertsButton() {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    setEnabled(
      Boolean(
        getStoredCustomerFcmToken() &&
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
      )
    );
  }, []);

  const handleToggle = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      if (enabled) {
        await disableCustomerPushNotifications();
        setEnabled(false);
        setStatusMsg("Order alerts turned off.");
      } else {
        const res = await enableCustomerPushNotifications();
        setEnabled(res.ok);
        setStatusMsg(res.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer disabled:opacity-60 ${
          enabled
            ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
            : "bg-white border-[var(--brand-gold)]/40 text-[var(--brand-green-dark)] hover:bg-[var(--brand-cream-soft)]"
        }`}
      >
        {busy ? (
          <Loader2 size={13} className="animate-spin" />
        ) : enabled ? (
          <Bell size={13} />
        ) : (
          <BellOff size={13} />
        )}
        <span>{enabled ? "Order Alerts On" : "Enable Order Alerts"}</span>
      </button>
      {statusMsg && (
        <span className="text-[10px] text-gray-500 font-medium">{statusMsg}</span>
      )}
    </div>
  );
}
