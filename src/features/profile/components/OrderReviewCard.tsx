"use client";

import React, { useState } from "react";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import axiosInstance from "@/lib/axios";
import { extractErrorMessages } from "@/utils/extractErrorMessages";

type OrderReview = { rating: number; comment: string };

const LABELS = ["", "Bad", "Below average", "Average", "Good", "Excellent"];

interface OrderReviewCardProps {
  orderId: number;
  review: OrderReview | null;
  onSubmitted: (review: OrderReview) => void;
}

export default function OrderReviewCard({ orderId, review, onSubmitted }: OrderReviewCardProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSending, setIsSending] = useState(false);

  const submit = async () => {
    if (!rating || isSending) return;
    setIsSending(true);
    try {
      // The comment is optional for the customer; the API needs some text
      const text = comment.trim() || LABELS[rating];
      await axiosInstance.post("/feedback/submit", { order: orderId, rating, comment: text });
      toast.success("Thank you for your review!");
      onSubmitted({ rating, comment: text });
    } catch (err: any) {
      toast.error(err?.response?.data?.error || extractErrorMessages(err));
    } finally {
      setIsSending(false);
    }
  };

  const shown = review ? review.rating : rating;

  return (
    <section className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-100 shadow-[0_4px_20px_-6px_rgba(1,90,65,0.12)] text-center">
      <h4 className="text-lg font-bold text-[#0B3B2E]">
        {review ? "Your review" : "How was your food?"}
      </h4>
      {!review && (
        <p className="text-[13px] text-stone-500 mt-0.5">Tap a star to rate this order</p>
      )}

      <div className="flex justify-center gap-1 mt-3">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            disabled={!!review || isSending}
            onClick={() => setRating(value)}
            aria-label={`${value} star${value > 1 ? "s" : ""}`}
            aria-pressed={shown === value}
            className="p-1.5 transition-transform enabled:active:scale-90"
          >
            <Star
              size={36}
              strokeWidth={1.6}
              className={value <= shown ? "fill-[#F2B01E] text-[#F2B01E]" : "text-stone-300"}
            />
          </button>
        ))}
      </div>
      {shown > 0 && (
        <p className="text-xs font-semibold text-brand-green-dark mt-1">{LABELS[shown]}</p>
      )}

      {review ? (
        review.comment !== LABELS[review.rating] && (
          <p className="text-[13px] text-stone-600 mt-3 break-words">{review.comment}</p>
        )
      ) : (
        rating > 0 && (
          <div className="mt-4 space-y-3">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Tell us more (optional)"
              className="w-full rounded-2xl border border-stone-200 bg-[#FCFAF3] px-4 py-3 text-base sm:text-sm text-stone-800 outline-none focus:border-brand-green-dark resize-none"
            />
            <button
              type="button"
              onClick={submit}
              disabled={isSending}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-brand-green-dark text-white text-sm font-bold py-3.5 transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              {isSending && <Loader2 size={16} className="animate-spin" />}
              {isSending ? "Sending..." : "Submit review"}
            </button>
          </div>
        )
      )}
    </section>
  );
}
