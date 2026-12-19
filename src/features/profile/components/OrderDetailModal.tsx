"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowLeft,
  Ban,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  CookingPot,
  PackageCheck,
  Receipt,
  Utensils,
} from "lucide-react";
import { ScooterIcon } from "../../order/components/ScooterIcon";
import { toast } from "sonner";
import { extractErrorMessages } from "@/utils/extractErrorMessages";
import { getOrderDetailApi } from "../api/profileApi";
import type { Order } from "../hooks/useProfileHook";
import LiveOrderTrackingMap from "../../order/components/LiveOrderTrackingMap";
import DeliveryAddressCard from "./DeliveryAddressCard";
import OrderReviewCard from "./OrderReviewCard";

interface OrderDetailModalProps {
  orderId: number | null;
  onClose: () => void;
}

export default function OrderDetailModal({
  orderId,
  onClose,
}: OrderDetailModalProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (orderId == null) {
      setOrder(null);
      return;
    }

    let isCurrent = true;
    setLoading(true);
    setOrder(null);

    getOrderDetailApi(orderId)
      .then((data: Order) => {
        if (isCurrent) setOrder(data);
      })
      .catch((err) => {
        if (isCurrent) toast.error(extractErrorMessages(err));
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [orderId]);

  // Refresh an active order so partner assignment, status and rider GPS reach the map.
  const loadedId = order?.id;
  const isActive = !!order && order.status !== "delivered" && order.status !== "cancelled";
  useEffect(() => {
    if (orderId == null || loadedId !== orderId || !isActive) return;

    let isCurrent = true;
    const timer = setInterval(() => {
      if (document.hidden) return;
      getOrderDetailApi(orderId)
        .then((data: Order) => {
          if (isCurrent) setOrder(data);
        })
        .catch(() => {});
    }, 10000);

    return () => {
      isCurrent = false;
      clearInterval(timer);
    };
  }, [orderId, loadedId, isActive]);

  // A realtime ping says the rider moved: fetch the new position now (at most every 2.5s).
  const lastRiderFetch = useRef(0);
  const refreshRiderPosition = useCallback(() => {
    if (orderId == null || Date.now() - lastRiderFetch.current < 2500) return;
    lastRiderFetch.current = Date.now();
    getOrderDetailApi(orderId)
      .then((data: Order) => {
        setOrder((prev) => (prev && prev.id === data.id ? data : prev));
      })
      .catch(() => {});
  }, [orderId]);

  if (orderId == null) return null;

  const formatTime = (value?: string | null) => {
    if (!value) return null;
    const date = new Date(value);
    const time = date
      .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
      .toUpperCase();
    const day =
      date.toDateString() === new Date().toDateString()
        ? "Today"
        : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return `${day}, ${time}`;
  };

  const status = order?.status ?? "pending";
  const currentStepIdx =
    status === "out_for_delivery" ? 2 : status === "delivered" ? 4 : 1;
  const isPacked = status === "ready_for_pickup";

  const BANNERS: Record<string, { icon: React.ElementType; title: string; desc: string }> = {
    pending: { icon: Clock, title: "Order Received", desc: "The kitchen will start your food shortly." },
    preparing: { icon: CookingPot, title: "Cooking in Kitchen", desc: "Your delicious food is being prepared!" },
    ready_for_pickup: { icon: PackageCheck, title: "Food Packed & Ready", desc: "Waiting for a delivery partner to pick it up." },
    out_for_delivery: { icon: ScooterIcon, title: "On the Way", desc: "Your food is heading to your doorstep!" },
    delivered: { icon: CheckCircle2, title: "Delivered", desc: "Enjoy your meal!" },
    cancelled: { icon: Ban, title: "Order Cancelled", desc: "This order was cancelled." },
  };
  const banner = BANNERS[status] ?? BANNERS.preparing;
  const BannerIcon = banner.icon;
  const StatusIcon = status === "preparing" ? ChefHat : banner.icon;
  const isCancelled = status === "cancelled";

  const TIMELINE_STEPS = [
    {
      title: "Order Placed",
      desc: formatTime(order?.created_at) || "Order received",
      icon: Utensils,
    },
    {
      title: isPacked || currentStepIdx > 1 ? "Food Prepared" : "Preparing Your Food",
      desc: isPacked
        ? "Packed and ready for pickup"
        : currentStepIdx > 1
        ? formatTime(order?.packed_at) || "Packed"
        : "In Kitchen",
      icon: CookingPot,
    },
    {
      title: "Out for Delivery",
      desc:
        currentStepIdx < 2
          ? "You'll be notified soon!"
          : order?.delivery_boy?.name
          ? `With ${order.delivery_boy.name}`
          : "On the way to you",
      icon: ScooterIcon,
    },
    {
      title: "Delivered",
      desc: status === "delivered" ? "Enjoy your meal!" : "At your doorstep",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="fixed inset-0 z-[1000] flex flex-col justify-end sm:justify-center sm:items-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Background Dim Dismissal */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Main Container: Native app full-height sheet on mobile, rounded card on desktop */}
      <div className="relative w-full h-[96dvh] sm:h-auto sm:max-h-[92vh] sm:max-w-2xl bg-[#FCFAF3] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 z-10 border border-[#EADBCA]">
        <div className="px-4 pt-4 pb-3 sm:px-6 sm:pt-5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              onClick={onClose}
              className="w-11 h-11 rounded-full bg-[#F6F3EA] border border-stone-100 text-brand-green-dark flex items-center justify-center shadow-sm transition-transform active:scale-95 shrink-0"
              aria-label="Back"
            >
              <ArrowLeft size={21} />
            </button>
            <div className="min-w-0">
              <h3 className="text-xl sm:text-2xl font-bold text-[#0B3B2E] leading-tight truncate">
                Order #{orderId}
              </h3>
              <p className="text-[13px] font-medium text-brand-green-dark leading-tight">
                Empire Plaza Dining
              </p>
            </div>
          </div>

          {order && (
            <span
              className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide border shrink-0 max-w-[46%] ${
                isCancelled
                  ? "bg-red-50 text-red-700 border-red-100"
                  : "bg-[#E4F1E6] text-brand-green-dark border-[#D5E8D8]"
              }`}
            >
              <StatusIcon size={17} className="shrink-0" />
              <span className="leading-tight">{order.status.replace(/_/g, " ")}</span>
            </span>
          )}
        </div>

        {/* ==========================================================
            2. SCROLLABLE CONTENT BODY
            ========================================================== */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 pt-1 sm:px-6 space-y-4">
          {loading || !order ? (
            <div className="space-y-4">
              <div className="h-64 rounded-3xl bg-stone-200/60 animate-pulse" />
              <div className="h-40 rounded-2xl bg-stone-200/60 animate-pulse" />
              <div className="h-40 rounded-2xl bg-stone-200/60 animate-pulse" />
            </div>
          ) : (
            <>
              <section
                className={`flex items-center gap-4 rounded-3xl border px-5 py-4 ${
                  isCancelled
                    ? "bg-red-50 border-red-100 text-red-700"
                    : "bg-[#EAF3E9] border-[#DCEADB] text-brand-green-dark"
                }`}
              >
                <BannerIcon size={40} strokeWidth={1.8} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-bold leading-snug">{banner.title}</h4>
                  <p className="text-[13px] text-stone-600 mt-0.5 leading-snug">{banner.desc}</p>
                </div>
                {isActive && (
                  <span className="flex gap-2 shrink-0" aria-hidden="true">
                    {[0, 200, 400].map((delay) => (
                      <span
                        key={delay}
                        className="w-2.5 h-2.5 rounded-full bg-[#2E9E5B] animate-pulse"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </span>
                )}
              </section>

              {order.status === "delivered" && (
                <OrderReviewCard
                  key={order.id}
                  orderId={order.id}
                  review={order.review ?? null}
                  onSubmitted={(review) =>
                    setOrder((prev) => (prev ? { ...prev, review } : null))
                  }
                />
              )}

              {/* ==========================================================
                  HERO LIVE TRACKING MAP (Active for all non-completed orders)
                  ========================================================== */}
              {order.status !== "delivered" && order.status !== "cancelled" && (
                <section>
                  <LiveOrderTrackingMap
                    orderId={order.id}
                    deliveryAddress={order.delivery_address}
                    deliveryLat={order.delivery_latitude}
                    deliveryLng={order.delivery_longitude}
                    deliveryBoy={order.delivery_boy}
                    orderStatus={order.status}
                    orderCreatedAt={order.created_at}
                    onRiderMoved={refreshRiderPosition}
                    onStatusUpdate={(newStatus) =>
                      setOrder((prev) => (prev ? { ...prev, status: newStatus } : null))
                    }
                  />
                </section>
              )}

              {/* ==========================================================
                  VERTICAL LIVE ORDER TIMELINE (Top Food Delivery App Standard!)
                  ========================================================== */}
              {order.status !== "cancelled" && (
                <section
                  id="order-journey"
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-100 shadow-[0_4px_20px_-6px_rgba(1,90,65,0.12)]"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div>
                      <span className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#1F9D4C]">
                        <span className="w-8 h-8 rounded-full bg-[#FBF5D9] flex items-center justify-center">
                          <Activity size={17} />
                        </span>
                        Live Tracking
                      </span>
                      <h4 className="text-xl font-bold text-[#0B3B2E] mt-1">Order Journey</h4>
                    </div>

                    <span className="flex items-center gap-2 text-xs font-semibold text-brand-green-dark bg-[#E9F3E8] px-3.5 py-2 rounded-full shrink-0">
                      <Clock size={16} />
                      {order.status === "delivered" ? "Completed" : "In Progress"}
                    </span>
                  </div>

                  <ol>
                    {TIMELINE_STEPS.map((step, idx) => {
                      const isPast = idx < currentStepIdx;
                      const isCurrent = idx === currentStepIdx;
                      const IconComponent = step.icon;
                      const isLast = idx === TIMELINE_STEPS.length - 1;

                      return (
                        <li key={idx} className="relative flex items-center gap-5 pb-6 last:pb-0">
                          {!isLast && (
                            <span
                              aria-hidden="true"
                              className={`absolute left-[25px] top-[52px] bottom-0 border-l-2 border-dashed ${
                                isPast ? "border-brand-green-dark/60" : "border-stone-200"
                              }`}
                            />
                          )}
                          <span
                            className={`w-[52px] h-[52px] rounded-full flex items-center justify-center shrink-0 ${
                              isPast
                                ? "bg-brand-green-dark text-white"
                                : isCurrent
                                ? "bg-[#1F9D4C] text-white ring-[6px] ring-[#E3F2DC] ring-inset"
                                : "bg-stone-100 text-stone-400"
                            }`}
                          >
                            <IconComponent size={isCurrent ? 23 : 25} />
                          </span>

                          <div className="min-w-0 flex-1">
                            <h5
                              className={`text-[15px] font-semibold ${
                                isPast || isCurrent ? "text-[#0B3B2E]" : "text-stone-500"
                              }`}
                            >
                              {step.title}
                            </h5>
                            <p
                              className={`text-[13px] mt-0.5 leading-snug ${
                                isCurrent ? "text-[#1F9D4C] font-medium" : "text-stone-500"
                              }`}
                            >
                              {step.desc}
                            </p>
                          </div>

                          {isPast && (
                            <span className="w-9 h-9 rounded-full bg-[#E9F3E8] text-[#1F9D4C] flex items-center justify-center shrink-0">
                              <Check size={20} strokeWidth={2.75} />
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              {/* ==========================================================
                  ITEMS ORDERED LIST (Modern Food App Layout)
                  ========================================================== */}
              <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EADBCA] shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div className="flex items-center gap-2">
                    <Receipt size={16} className="text-[#0F3D2E]" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#0F3D2E]">
                      Items Ordered ({order.items.length})
                    </h4>
                  </div>
                </div>

                <div className="divide-y divide-stone-100">
                  {order.items.map((item) => {
                    const isVeg =
                      item.item_name.toLowerCase().includes("veg") &&
                      !item.item_name.toLowerCase().includes("non");

                    return (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          {/* Veg / Non-Veg Indicator */}
                          <div
                            className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 ${
                              isVeg
                                ? "border-emerald-600 bg-emerald-50"
                                : "border-red-600 bg-red-50"
                            }`}
                          >
                            <div
                              className={`w-2 h-2 rounded-full ${
                                isVeg ? "bg-emerald-600" : "bg-red-600"
                              }`}
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-stone-800 break-words">
                              {item.item_name}
                            </p>
                            {item.variant_name && (
                              <span className="text-[10px] font-bold text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded">
                                {item.variant_name}
                              </span>
                            )}
                            <p className="text-[11px] text-stone-400 font-medium pt-0.5">
                              ₹{item.unit_price} each
                            </p>
                          </div>
                        </div>

                        {/* Quantity Pill & Price */}
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-extrabold text-[#0F3D2E] bg-[#FAF5EB] border border-[#EADBCA] px-2 py-0.5 rounded-md">
                            {item.quantity}×
                          </span>
                          <span className="text-xs sm:text-sm font-black text-stone-900 min-w-[65px] text-right">
                            ₹{item.line_total}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Special Instructions */}
                {order.special_instructions && (
                  <div className="p-3 bg-[#FAF5EB] rounded-2xl border border-[#EADBCA] text-xs text-stone-600 italic">
                    <span className="font-bold text-[#0F3D2E] not-italic block mb-0.5">
                      Cooking Request:
                    </span>
                    “{order.special_instructions}”
                  </div>
                )}
              </section>

              {/* ==========================================================
                  BILL & PAYMENT SUMMARY
                  ========================================================== */}
              <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EADBCA] shadow-sm space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#0F3D2E] pb-2 border-b border-stone-100">
                  Bill Summary
                </h4>

                <div className="space-y-2 text-xs sm:text-sm font-medium text-stone-600">
                  <div className="flex justify-between">
                    <span>Item Total</span>
                    <span className="font-bold text-stone-800">
                      ₹
                      {order.items
                        .reduce((acc, curr) => acc + Number(curr.line_total), 0)
                        .toFixed(2)}
                    </span>
                  </div>

                  {(() => {
                    // Whatever is left of the total after items, GST and delivery is packing
                    const packing =
                      Number(order.total_price) -
                      Number(order.gst_amount || 0) -
                      Number(order.delivery_fee || 0) -
                      order.items.reduce((acc, curr) => acc + Number(curr.line_total), 0);
                    return packing >= 0.01 ? (
                      <div className="flex justify-between">
                        <span>Packing Charges</span>
                        <span className="font-bold text-stone-800">₹{packing.toFixed(2)}</span>
                      </div>
                    ) : null;
                  })()}

                  {Number(order.gst_amount) > 0 && (
                    <div className="flex justify-between">
                      <span>GST</span>
                      <span className="font-bold text-stone-800">₹{order.gst_amount}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-bold text-stone-800">
                      {order.delivery_fee && Number(order.delivery_fee) > 0 ? (
                        `₹${order.delivery_fee}`
                      ) : (
                        <span className="text-emerald-600 font-bold uppercase tracking-wider">
                          Free
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between pt-2 border-t border-stone-100 text-sm sm:text-base font-black text-[#0F3D2E]">
                    <span>Grand Total</span>
                    <span>₹{order.total_price}</span>
                  </div>
                </div>

                {/* Payment Status Pill */}
                <div className="pt-2 flex items-center justify-between text-xs border-t border-stone-100">
                  <span className="text-stone-500 font-bold">Payment Method</span>
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    {order.payment_status.toUpperCase()}
                  </span>
                </div>
              </section>

              <DeliveryAddressCard order={order} onChanged={setOrder} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
