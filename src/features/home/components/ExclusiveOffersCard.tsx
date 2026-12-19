"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Slider from "react-slick";
import { ArrowRight, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { useStoreStatus, OfferBannerSlide } from "@/hooks/useStoreStatus";
import { useCelebrationTheme } from "@/context/CelebrationThemeContext";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function ExclusiveOffersCard() {
  const storeStatus = useStoreStatus();
  const { isCelebrationActive, activeTheme } = useCelebrationTheme();
  const isChristmas = isCelebrationActive && activeTheme === "christmas";
  const sliderRef = useRef<Slider | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  // If the admin turned off the offer card, don't display it
  if (!storeStatus.isOfferCardActive) {
    return null;
  }

  const slides: OfferBannerSlide[] =
    storeStatus.activeOfferBanners && storeStatus.activeOfferBanners.length > 0
      ? storeStatus.activeOfferBanners
      : [
          {
            id: 0,
            badgeText:
              isChristmas && !storeStatus.offerBadgeText
                ? "Christmas Special"
                : storeStatus.offerBadgeText || "",
            title:
              isChristmas && !storeStatus.offerTitle
                ? "Festive Feasts & Offers"
                : storeStatus.offerTitle || "",
            subtitle:
              isChristmas && !storeStatus.offerSubtitle
                ? "Celebrate the season with signature roasts and holiday delights"
                : storeStatus.offerSubtitle || "",
            image:
              isChristmas && !storeStatus.offerBannerImage
                ? "/christmas-banner.webp"
                : storeStatus.offerBannerImage || "/offers-banner.webp",
            hideTextOverlay: Boolean(
              storeStatus.hideTextOverlay ||
                (!storeStatus.offerTitle &&
                  !storeStatus.offerSubtitle &&
                  !storeStatus.offerBadgeText)
            ),
          },
        ];

  const renderSlide = (slide: OfferBannerSlide, index: number) => {
    const isPureGraphic = Boolean(
      slide.hideTextOverlay ||
        (!slide.title && !slide.subtitle && !slide.badgeText)
    );
    const bannerSrc = slide.image || "/offers-banner.webp";

    return (
      <Link
        key={slide.id || index}
        href="/menu?offers=true"
        className="group relative block w-full overflow-hidden rounded-2xl border border-[var(--brand-gold)]/30 shadow-md transition-all duration-300"
      >
        <div className="relative min-h-[170px] sm:min-h-[210px] lg:min-h-[240px] w-full flex items-center bg-[#0d1f18]">
          {/* Festive Holiday Corner Ribbon */}
          {isCelebrationActive && (
            <div className="absolute top-0 right-0 z-20 pointer-events-none">
              <div
                className={`flex items-center gap-1.5 text-[8px] sm:text-[9px] font-black uppercase tracking-widest py-1 px-3 rounded-bl-xl shadow-md border-b border-l ${
                  activeTheme === "onam"
                    ? "bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 text-amber-950 border-amber-300/60"
                    : activeTheme === "vishu"
                    ? "bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-600 text-amber-950 border-yellow-200"
                    : activeTheme === "eid"
                    ? "bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-900 text-amber-200 border-amber-300/40"
                    : activeTheme === "diwali"
                    ? "bg-gradient-to-r from-orange-600 via-amber-500 to-orange-800 text-amber-100 border-amber-300/50"
                    : "bg-gradient-to-r from-red-600 via-rose-600 to-red-800 text-amber-200 border-amber-300/40"
                }`}
              >
                <span className="text-[10px]">
                  {activeTheme === "onam"
                    ? "🌼"
                    : activeTheme === "vishu"
                    ? "🌟"
                    : activeTheme === "eid"
                    ? "🌙"
                    : activeTheme === "diwali"
                    ? "🪔"
                    : "🎄"}
                </span>
                <span>
                  {activeTheme === "onam"
                    ? "Onam Special"
                    : activeTheme === "vishu"
                    ? "Vishu Special"
                    : activeTheme === "eid"
                    ? "Eid Special"
                    : activeTheme === "diwali"
                    ? "Diwali Special"
                    : "Holiday Special"}
                </span>
              </div>
            </div>
          )}

          {/* Background Poster Image */}
          <img
            src={bannerSrc}
            alt={slide.title || "Empire Plaza Special Offers"}
            className={`absolute inset-0 h-full w-full object-cover ${
              isPureGraphic ? "object-center" : "object-[85%_35%] sm:object-center"
            } transition-transform duration-700 ease-out group-hover:scale-105`}
          />

          {/* Gradient Overlay & Text Content (Only shown if NOT pure graphic) */}
          {!isPureGraphic && (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/75 to-transparent sm:via-black/60" />

              <div className="relative z-10 w-[75%] sm:w-[60%] lg:w-[58%] p-5 sm:p-6 lg:p-8 flex flex-col justify-center">
                {slide.badgeText && (
                  <div className="inline-flex items-center gap-1.5 self-start rounded-full bg-[var(--brand-gold)]/20 border border-[var(--brand-gold)]/40 px-2.5 py-0.5 mb-2 backdrop-blur-sm">
                    <Flame className="w-3 h-3 text-[var(--brand-gold)] animate-pulse" />
                    <span className="text-[8px] sm:text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-[var(--brand-gold)]">
                      {slide.badgeText}
                    </span>
                  </div>
                )}

                {slide.title && (
                  <h3 className="text-white text-[19px] sm:text-[22px] lg:text-[28px] font-serif font-black leading-tight mb-1 drop-shadow-sm">
                    {slide.title}
                  </h3>
                )}

                {slide.subtitle && (
                  <p className="text-gray-200 text-[10px] sm:text-[11px] lg:text-[13px] font-medium leading-snug mb-3.5 sm:mb-4">
                    {slide.subtitle}
                  </p>
                )}

                <div>
                  <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg bg-[var(--brand-gold)] px-3.5 py-1.5 sm:px-4 sm:py-2 text-[9px] sm:text-[10px] lg:text-[11px] font-black uppercase tracking-wider text-[#0d1f18] shadow-sm transition-all duration-200 group-hover:bg-amber-400 group-hover:shadow-md">
                    View Offers
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </Link>
    );
  };

  if (slides.length === 1) {
    return renderSlide(slides[0], 0);
  }

  const sliderSettings = {
    infinite: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    speed: 600,
    autoplay: true,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    arrows: false,
    dots: false,
    swipe: true,
    beforeChange: (_current: number, next: number) => setActiveSlide(next),
  };

  return (
    <div className="relative w-full group/carousel">
      <Slider ref={sliderRef} {...sliderSettings}>
        {slides.map((slide, idx) => (
          <div key={slide.id || idx} className="outline-none">
            {renderSlide(slide, idx)}
          </div>
        ))}
      </Slider>

      {/* Desktop Left / Right Navigation Arrows */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          sliderRef.current?.slickPrev();
        }}
        aria-label="Previous poster"
        className="hidden sm:flex opacity-0 group-hover/carousel:opacity-100 absolute left-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white items-center justify-center transition-all cursor-pointer backdrop-blur-xs"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          sliderRef.current?.slickNext();
        }}
        aria-label="Next poster"
        className="hidden sm:flex opacity-0 group-hover/carousel:opacity-100 absolute right-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white items-center justify-center transition-all cursor-pointer backdrop-blur-xs"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Slide Dots Indicator */}
      <div className="flex items-center justify-center gap-1.5 mt-2.5">
        {slides.map((s, idx) => (
          <button
            key={s.id || idx}
            type="button"
            onClick={() => sliderRef.current?.slickGoTo(idx)}
            aria-label={`Go to poster ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              activeSlide === idx
                ? "w-5 bg-[#0F3D2E]"
                : "w-1.5 bg-[#0F3D2E]/25 hover:bg-[#0F3D2E]/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
