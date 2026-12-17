"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";

export interface DeliveryTimeSettings {
  prepMinutes: number;
  minutesPerKm: number;
  extraMinutes: number;
}

/** The delivery time values the admin set, or null until they have loaded. */
export function useDeliveryTimeSettings(): DeliveryTimeSettings | null {
  const [settings, setSettings] = useState<DeliveryTimeSettings | null>(null);

  useEffect(() => {
    let active = true;
    const read = (value: unknown, fallback: number) =>
      typeof value === "number" && value >= 0 ? value : fallback;
    const apply = (data: Record<string, unknown>) => {
      if (!active) return;
      setSettings({
        prepMinutes: read(data.prep_time_minutes, 20),
        minutesPerKm: read(data.minutes_per_km, 4),
        extraMinutes: read(data.extra_delivery_minutes, 5),
      });
    };
    axiosInstance
      .get("/settings/site-settings")
      .then((res) => apply(res.data || {}))
      // No time is better than a wrong one: leave it hidden if the settings cannot load
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return settings;
}

/** Minutes until the food reaches the customer. */
export function minutesToDoor(
  settings: DeliveryTimeSettings,
  km: number,
  status: string,
  orderCreatedAt?: string | null
) {
  const ride = Math.ceil(km * settings.minutesPerKm);
  if (status === "out_for_delivery") return Math.max(ride + settings.extraMinutes, 2);
  if (status === "ready_for_pickup") return ride + settings.extraMinutes;

  const created = orderCreatedAt ? new Date(orderCreatedAt).getTime() : NaN;
  const elapsed = Number.isFinite(created) ? Math.max(0, Math.floor((Date.now() - created) / 60000)) : 0;
  // A kitchen running late still needs a few minutes, so cooking time never drops to zero
  const cooking = Math.max(settings.prepMinutes - elapsed, Math.min(5, settings.prepMinutes));
  return cooking + ride + settings.extraMinutes;
}
