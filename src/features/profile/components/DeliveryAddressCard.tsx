"use client";

import React, { useState } from "react";
import { Check, Loader2, MapPin, X } from "lucide-react";
import { toast } from "sonner";
import axiosInstance from "@/lib/axios";
import { extractErrorMessages } from "@/utils/extractErrorMessages";
import { shortPlaceName } from "@/utils/shortPlaceName";
import type { Order } from "../hooks/useProfileHook";

interface AddressOption {
  id: number;
  address_type: string;
  full_name: string;
  address_line: string;
  city: string;
  distance_km: number | null;
  is_current: boolean;
  allowed: boolean;
  reason: string;
}

const CHANGEABLE = ["pending", "preparing", "ready_for_pickup"];
const MAX_CHANGES = 2;

const errorText = (err: any) => err?.response?.data?.error || extractErrorMessages(err);

export default function DeliveryAddressCard({
  order,
  onChanged,
}: {
  order: Order;
  onChanged: (order: Order) => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [options, setOptions] = useState<AddressOption[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const canChange =
    CHANGEABLE.includes(order.status) && (order.address_change_count ?? 0) < MAX_CHANGES;

  const openSheet = async () => {
    setOpen(true);
    setSelectedId(null);
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/orders/my-orders/${order.id}/address`);
      setOptions(res.data.data.addresses);
    } catch (err) {
      toast.error(errorText(err));
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const confirm = async () => {
    if (selectedId == null || saving) return;
    setSaving(true);
    try {
      const res = await axiosInstance.post(`/orders/my-orders/${order.id}/address`, {
        address_id: selectedId,
      });
      onChanged(res.data.data);
      toast.success("Delivery address updated");
      setOpen(false);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EADBCA] shadow-sm flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-[#0F3D2E] text-[#D9A441] flex items-center justify-center shrink-0 shadow-sm mt-0.5">
          <MapPin size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#D9A441]">
              Delivering To
            </span>
            {canChange && (
              <button
                type="button"
                onClick={openSheet}
                className="rounded-full border border-[#0F3D2E] px-3.5 py-1.5 text-xs font-bold text-[#0F3D2E] transition hover:bg-[#0F3D2E] hover:text-white active:scale-95"
              >
                Change
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm font-bold text-stone-800 mt-0.5">
            {order.customer_name} • +91 {order.customer_phone}
          </p>
          <p className="text-xs text-stone-600 leading-relaxed mt-1 break-words">
            {order.delivery_address}
          </p>
          {order.status === "out_for_delivery" && (
            <p className="text-[11px] text-stone-500 mt-2">
              Your food is on the way, so the address can no longer be changed.
            </p>
          )}
        </div>
      </section>

      {open && (
        <div className="fixed inset-0 z-[1010] flex items-end sm:items-center justify-center bg-black/50">
          <div className="absolute inset-0" onClick={() => !saving && setOpen(false)} />
          <div
            role="dialog"
            aria-label="Change delivery address"
            className="relative w-full sm:max-w-md max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between p-5 pb-3">
              <h3 className="text-base font-bold text-[#0F3D2E]">Change delivery address</h3>
              <button
                type="button"
                onClick={() => !saving && setOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-[#FAF5EB] text-[#0F3D2E] flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 space-y-2.5">
              {loading ? (
                <div className="py-10 flex justify-center">
                  <Loader2 size={24} className="animate-spin text-[#0F3D2E]" />
                </div>
              ) : options.length === 0 ? (
                <p className="py-8 text-center text-sm text-stone-500">No saved addresses.</p>
              ) : (
                options.map((option) => {
                  const selectable = option.allowed && !option.is_current;
                  const selected = selectedId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={!selectable}
                      onClick={() => setSelectedId(option.id)}
                      className={`w-full flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? "border-[#0F3D2E] bg-[#F4F9F6]"
                          : selectable
                          ? "border-[#EADBCA] bg-white hover:bg-[#FCFAF5]"
                          : "border-stone-100 bg-stone-50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 ${
                          selected
                            ? "border-[#0F3D2E] bg-[#0F3D2E] text-white"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {selected && <Check size={13} strokeWidth={3.5} />}
                      </span>
                      <span className={`min-w-0 flex-1 ${selectable ? "" : "opacity-60"}`}>
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {option.address_type || "Address"}
                          </span>
                          {option.distance_km != null && (
                            <span className="text-[11px] text-stone-500">{option.distance_km} km</span>
                          )}
                        </span>
                        <span className="block text-xs text-stone-600 mt-0.5">
                          {shortPlaceName(option)}
                        </span>
                        {(option.is_current || option.reason) && (
                          <span
                            className={`block text-[11px] font-semibold mt-1 ${
                              option.is_current ? "text-emerald-700" : "text-red-600"
                            }`}
                          >
                            {option.is_current ? "Current address" : option.reason}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="p-5">
              <button
                type="button"
                onClick={confirm}
                disabled={selectedId == null || saving}
                className="w-full rounded-full bg-[#0F3D2E] py-3.5 text-sm font-semibold text-white flex items-center justify-center gap-2 transition disabled:bg-stone-300 disabled:text-stone-500"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                Confirm new address
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
