"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  User,
  MapPin,
  ChevronDown,
  ShoppingCart,
  HelpCircle,
  CalendarDays,
  ConciergeBell,
  Search,
  X,
  ArrowRight,
} from "lucide-react";

// Imported Remix Icons
import {
  RiChatSmile3Line,
  RiChatSmile3Fill,
  RiUserStarLine,
  RiUserStarFill,
  RiHome5Line,
  RiHome5Fill,
  RiRestaurantLine,
  RiRestaurantFill,
} from "react-icons/ri";

import ReservationModal from "@/features/reservation/ReservationMain";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { shortPlaceName } from "@/utils/shortPlaceName";
import useDeliveryLocationHook from "@/features/address/hook/useDeliveryLocationHook";
import { useStoreStatus } from "@/hooks/useStoreStatus";
import HeaderSearchDropdown from "./HeaderSearchDropdown";

export default function UserHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeStatus = useStoreStatus();
  const desktopClosedRef = useRef<HTMLDivElement | null>(null);
  const mobileClosedRef = useRef<HTMLDivElement | null>(null);
  const [closedBannerHeight, setClosedBannerHeight] = useState(0);

  useEffect(() => {
    if (storeStatus.loading || storeStatus.isOpen) {
      setClosedBannerHeight(0);
      return;
    }
    const updateHeight = () => {
      const mobileH = mobileClosedRef.current?.offsetHeight || 0;
      const desktopH = desktopClosedRef.current?.offsetHeight || 0;
      setClosedBannerHeight(mobileH || desktopH);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    if (desktopClosedRef.current) observer.observe(desktopClosedRef.current);
    if (mobileClosedRef.current) observer.observe(mobileClosedRef.current);
    window.addEventListener("resize", updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [storeStatus.loading, storeStatus.isOpen, storeStatus.formattedHoursText]);

  const {
    location,
    loading: isLocationLoading,
  } = useDeliveryLocationHook();

  const deliveryLocation = location
    ? shortPlaceName(location) || "Select Location"
    : "Select Location";
  const deliveryLabel = location?.address_type || "";

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const updateLoginStatus = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
    };

    updateLoginStatus();

    // Prefetch all key routes for instantaneous 0ms page transitions
    router.prefetch("/login");
    router.prefetch("/login?redirect=/profile");
    router.prefetch("/login?redirect=/address?source=header");
    router.prefetch("/profile");
    router.prefetch("/address?source=header");
    router.prefetch("/menu");
    router.prefetch("/about");

    window.addEventListener("storage", updateLoginStatus);
    window.addEventListener("focus", updateLoginStatus);
    return () => {
      window.removeEventListener("storage", updateLoginStatus);
      window.removeEventListener("focus", updateLoginStatus);
    };
  }, [router]);

  const handleLocationClick = () => {
    const loggedIn =
      localStorage.getItem("isLoggedIn") === "true";

    router.push(
      loggedIn
        ? "/address?source=header"
        : "/login?redirect=/address?source=header"
    );
  };

  const handleProfileClick = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    const loggedIn =
      localStorage.getItem("isLoggedIn") === "true";

    router.push(
      loggedIn
        ? "/profile"
        : "/login?redirect=/profile"
    );
  };

  /*
   * GLOBAL SEARCH
   */
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || ""
  );

  const cartItems = useSelector(
    (state: RootState) => state.cart.items
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const [isSearchOpen, setIsSearchOpen] =
    useState(false);
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] =
    useState(false);

  const [isReservationOpen, setIsReservationOpen] =
    useState(false);

  // 🌟 SMOOTH SCROLL LOGIC: Scroll down = Hide Search | Scroll up = Show Search (NO JITTER)
  const [isScrolled, setIsScrolled] = useState(false);

  /*
   * ------------------------------------------------
   * SYNC URL SEARCH -> INPUT
   * ------------------------------------------------
   */
  useEffect(() => {
    const urlSearch =
      searchParams.get("search") || "";

    if (urlSearch !== searchQuery) {
      setSearchQuery(urlSearch);
    }
  }, [searchParams]);

  /*
   * ------------------------------------------------
   * SUBMIT SEARCH HANDLERS
   * Only navigate when user explicitly presses Enter or clicks search
   * (Does NOT reload or re-fetch page on every keystroke)
   * ------------------------------------------------
   */
  const handlePerformSearch = (queryText?: string) => {
    const q = (queryText !== undefined ? queryText : searchQuery).trim();
    setIsSearchDropdownOpen(false);
    if (q) {
      router.push(`/menu?search=${encodeURIComponent(q)}`);
    } else if (pathname === "/menu") {
      router.push("/menu");
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handlePerformSearch();
    }
  };

  useEffect(() => {
    let lastY = window.scrollY;

    // Set initial header height
    document.documentElement.style.setProperty("--mobile-header-height", "115px");

    const handleScroll = () => {
      if (window.innerWidth >= 768) return;
      const currentY = window.scrollY;
      const diff = currentY - lastY;

      // 12px threshold: prevents scroll jitter
      if (currentY > 80 && diff > 12) {
        setIsScrolled(true);
        document.documentElement.style.setProperty("--mobile-header-height", "70px");
      } else if (diff < -12 || currentY <= 30) {
        setIsScrolled(false);
        document.documentElement.style.setProperty("--mobile-header-height", "115px");
      }

      lastY = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Mobile Navigation Links
  const mobileNavLinks = [
    {
      name: "Home",
      path: "/",
      icon: RiHome5Line,
      activeIcon: RiHome5Fill,
      isLucide: false,
    },
    {
      name: "Menu",
      path: "/menu",
      icon: RiRestaurantLine,
      activeIcon: RiRestaurantFill,
      isLucide: false,
    },
    {
      name: "About Us",
      path: "/about",
      icon: RiUserStarLine,
      activeIcon: RiUserStarFill,
      isLucide: false,
    },
    {
      name: "Profile",
      path: "/profile",
      icon: User,
      activeIcon: User,
      isLucide: true,
    },
  ];

  // Desktop Navigation Links
  const desktopNavLinks = [
    {
      name: "Home",
      path: "/",
      icon: RiHome5Line,
      activeIcon: RiHome5Fill,
      isLucide: false,
    },
    {
      name: "Menu",
      path: "/menu",
      icon: RiRestaurantLine,
      activeIcon: RiRestaurantFill,
      isLucide: false,
    },
    {
      name: "About Us",
      path: "/about",
      icon: RiUserStarLine,
      activeIcon: RiUserStarFill,
      isLucide: false,
    },
    {
      name: "Contact Us",
      path: "/contact",
      icon: RiChatSmile3Line,
      activeIcon: RiChatSmile3Fill,
      isLucide: false,
    },
  ];

  return (
    <>
      {/* =========================================
          DESKTOP HEADER
          ========================================= */}

      <header className="hidden md:block fixed top-0 left-0 right-0 z-50">

        <div className="bg-brand-green-dark empire-geometric-bg text-[#F4F1EA] h-12 px-8 flex items-center justify-between relative">

          <button
            type="button"
            onClick={handleLocationClick}
            className="flex items-center gap-2 cursor-pointer text-left"
            aria-label="Select delivery location"
          >

            <MapPin
              size={20}
              className="text-[#D4AF37]"
            />

            <div className="flex flex-col justify-center">

              <span className="text-gray-300 text-[10px] leading-tight">
                {deliveryLabel ? (
                  <span className="font-bold uppercase tracking-wider text-white">{deliveryLabel}</span>
                ) : (
                  "Delivering to"
                )}
              </span>

              <div className="flex items-center gap-1">

                <span className="font-bold text-[#D4AF37] text-xs truncate max-w-[220px]">
                  {isLocationLoading
                    ? "Detecting..."
                    : deliveryLocation}
                </span>

                <ChevronDown
                  size={14}
                  className="text-[#D4AF37] shrink-0"
                />

              </div>

            </div>
          </button>

          <div
            className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-[1px] w-72 h-11 bg-brand-green-light flex items-center justify-center z-10"
            style={{
              clipPath:
                "path('M 0 44 L 20 44 Q 35 44 50 29 L 64 15 Q 79 0 94 0 L 194 0 Q 209 0 224 15 L 238 29 Q 253 44 268 44 L 288 44 Z')",
            }}
          >
            <Link
              href="/"
              className="relative w-32 h-30 flex items-center justify-center mt-1"
            >
              <Image
                src="/empireplaza.webp"
                alt="Empire Plaza Logo"
                fill
                className="object-contain p-1"
                priority
              />
            </Link>
          </div>

          <div className="flex items-center gap-6 text-xs font-semibold">

            <button
              type="button"
              onClick={() =>
                setIsReservationOpen(true)
              }
              aria-haspopup="dialog"
              className="flex items-center gap-1.5 transition hover:text-[#D4AF37]"
            >
              <ConciergeBell
                size={16}
                className="text-[#D4AF37]"
              />

              Book a Table
            </button>

            <div className="h-4 w-[1px] bg-[#D4AF37]/30" />

            <Link
              href="/contact"
              className="flex items-center gap-1.5 hover:text-[#D4AF37] transition"
            >
              <HelpCircle
                size={16}
                className="text-[#D4AF37]"
              />

              Help
            </Link>

          </div>
        </div>

        <div className={`bg-brand-green-light h-16 px-4 lg:px-8 flex items-center justify-between shadow-sm ${isSearchOpen && isSearchDropdownOpen && searchQuery.trim() ? "overflow-visible" : "overflow-hidden"}`}>

          <div
            className={`transition-all duration-500 ease-in-out hidden md:block ${
              isSearchOpen
                ? "w-1 lg:w-[2%]"
                : "w-[10%] lg:w-1/4"
            }`}
          />

          <nav
            className={`flex items-center gap-1 md:gap-2 xl:gap-4 text-[9px] lg:text-[10px] font-bold uppercase tracking-widest justify-center transition-all duration-500 ${
              isSearchOpen
                ? "flex-1"
                : "w-2/4"
            }`}
          >
            {desktopNavLinks.map(
              (item) => {
                const isActive =
                  pathname === item.path;

                const Icon = isActive
                  ? item.activeIcon
                  : item.icon;

                const iconProps =
                  item.isLucide
                    ? {
                        fill: isActive
                          ? "currentColor"
                          : "none",
                      }
                    : {};

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`relative isolate flex items-center gap-1 xl:gap-1.5 px-3 py-1 lg:px-4 lg:py-1.5 xl:px-5 xl:py-1.5 transition-all duration-300 ease-in-out whitespace-nowrap ${
                      isActive
                        ? "scale-105"
                        : "text-brand-green-dark hover:scale-105 rounded-md"
                    }`}
                  >
                    {isActive && (
                      <svg
                        className="absolute inset-0 w-full h-full text-brand-green-dark drop-shadow-md -z-10"
                        viewBox="0 0 100 40"
                        fill="currentColor"
                        preserveAspectRatio="none"
                      >
                        <path d="M 8 0 L 92 0 L 100 20 L 92 40 L 8 40 L 0 20 Z" />
                      </svg>
                    )}

                    <Icon
                      className={`relative z-10 w-3.5 h-3.5 xl:w-4 xl:h-4 ${
                        isActive
                          ? "text-brand-gold"
                          : "text-brand-green-dark"
                      }`}
                      {...iconProps}
                    />

                    <span
                      className={`relative z-10 ${
                        isActive
                          ? "text-brand-gold"
                          : "text-brand-green-dark"
                      }`}
                    >
                      {item.name}
                    </span>
                  </Link>
                );
              }
            )}
          </nav>

          <div
            className={`flex items-center justify-end gap-2 lg:gap-4 transition-all duration-500 ${
              isSearchOpen
                ? "w-auto"
                : "w-[25%] lg:w-1/4"
            }`}
          >

            <div className="relative">
              <div
                className={`flex items-center transition-all duration-500 ease-in-out overflow-hidden ${
                  isSearchOpen
                    ? "w-48 lg:w-56 xl:w-72 bg-gray-100 border border-brand-green-dark/20 rounded-full px-3 py-1.5 lg:py-2"
                    : "w-9 lg:w-10"
                }`}
              >

                {isSearchOpen ? (
                  <>
                    <Search
                      size={16}
                      className="text-brand-green-dark min-w-[16px]"
                    />

                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setIsSearchDropdownOpen(true);
                      }}
                      onFocus={() => setIsSearchDropdownOpen(true)}
                      onKeyDown={handleSearchKeyDown}
                      placeholder="Search food..."
                      className="bg-transparent appearance-none border-none outline-none text-xs w-full px-2 text-brand-green-dark placeholder:text-brand-green-dark"
                      autoFocus
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setIsSearchDropdownOpen(false);
                        setIsSearchOpen(false);
                      }}
                      className="text-brand-green-dark transition"
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchOpen(true);
                      setIsSearchDropdownOpen(true);
                    }}
                    className="p-2 lg:p-2.5 rounded-full border border-gray-200 hover:border-[#D97706] transition text-gray-700 ml-auto"
                  >
                    <Search
                      size={16}
                      className="xl:w-[18px] xl:h-[18px]"
                    />
                  </button>
                )}

              </div>

              {/* Desktop Search Dropdown */}
              <HeaderSearchDropdown
                searchQuery={searchQuery}
                isOpen={isSearchOpen && isSearchDropdownOpen && Boolean(searchQuery.trim())}
                onClose={() => setIsSearchDropdownOpen(false)}
                className="w-80 lg:w-96 right-0 left-auto"
              />
            </div>

            <Link
              href="/cart"
              className="relative p-2 lg:p-2.5 rounded-full border border-gray-200 hover:border-[#D97706] transition text-gray-700 shrink-0"
            >
              <ShoppingCart
                size={16}
                className="xl:w-[18px] xl:h-[18px]"
              />

              <span className="absolute -top-1 -right-1 bg-[#D97706] text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </Link>

            <div className="h-4 lg:h-5 w-[1px] bg-gray-300 mx-0.5 lg:mx-1 shrink-0" />

            <Link
              href={isLoggedIn ? "/profile" : "/login?redirect=/profile"}
              prefetch={true}
              aria-label="Profile"
              className="p-2 lg:p-2.5 rounded-full bg-brand-green-dark empire-geometric-bg border-2 border-brand-gold hover:scale-105 transition text-brand-gold shrink-0 flex items-center justify-center"
            >
              <User
                size={16}
                className="xl:w-[18px] xl:h-[18px]"
              />
            </Link>

          </div>
        </div>

        {!storeStatus.loading && !storeStatus.isOpen && (
          <div ref={desktopClosedRef} className="bg-rose-700 text-white text-xs py-2 px-6 flex items-center justify-center gap-2 font-semibold shadow-inner border-t border-rose-800 tracking-wide">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" />
            <span>
              {storeStatus.isTemporarilyPaused
                ? "⏸️ High order volume right now! Online ordering is temporarily paused and will resume shortly."
                : `🔴 Restaurant is currently closed for online orders. Browsing the menu is available, but ordering is paused${storeStatus.formattedHoursText ? ` (Opening Hours: ${storeStatus.formattedHoursText})` : ""}.`}
            </span>
          </div>
        )}
      </header>

      {/* =========================================
          MOBILE HEADER
          ========================================= */}

      <header className="block md:hidden bg-white fixed top-0 left-0 right-0 z-50 shadow-sm">

        {/* Mobile Top Green Bar */}

        <div className="bg-brand-green-dark empire-geometric-bg text-[#F4F1EA] h-[56px] px-3 flex items-center justify-between relative z-20">

          <button
            type="button"
            onClick={handleLocationClick}
            className="flex items-center gap-1.5 flex-1 text-left"
            aria-label="Select delivery location"
          >

            <MapPin
              size={16}
              className="text-[var(--brand-gold)] shrink-0"
            />

            <div className="flex flex-col justify-center">

              <span className="text-gray-300 text-[8px] leading-tight uppercase tracking-wider">
                {deliveryLabel ? (
                  <span className="font-bold text-white">{deliveryLabel}</span>
                ) : (
                  "Location"
                )}
              </span>

              <div className="flex items-center gap-1">

                <span className="font-bold text-[var(--brand-gold)] text-[9px] truncate max-w-[82px]">
                  {isLocationLoading
                    ? "Detecting..."
                    : deliveryLocation}
                </span>

                <ChevronDown
                  size={12}
                  className="text-[var(--brand-gold)] shrink-0"
                />

              </div>

            </div>
          </button>

          <div
            className="absolute left-1/2 -translate-x-1/2 bottom-[-1px] w-[220px] h-[36px] bg-white flex items-center justify-center z-30"
            style={{
              clipPath:
                "path('M 0 36 L 15 36 Q 30 36 40 24 L 50 12 Q 60 0 75 0 L 145 0 Q 160 0 170 12 L 180 24 Q 190 36 205 36 L 220 36 Z')",
            }}
          >
            <Link
              href="/"
              className="relative w-[110px] h-[26px] flex items-center justify-center mt-2"
            >
              <Image
                src="/empireplaza.webp"
                alt="Logo"
                fill
                className="object-contain"
                priority
              />
            </Link>
          </div>

          <div className="flex items-center justify-end flex-1 z-20">

            <button
              type="button"
              onClick={() =>
                setIsReservationOpen(true)
              }
              className="flex items-center gap-1 text-[var(--brand-gold)] hover:opacity-80 transition-opacity"
            >
              <span className="text-[8px] font-black uppercase tracking-widest mt-0.5 whitespace-nowrap">
                Book a Table
              </span>

              <ConciergeBell
                size={16}
                className="shrink-0"
              />
            </button>

          </div>
        </div>
        {/* 2. Mobile Bottom White Bar (Search) - Smooth slide up/down, keeps clean white strip */}
        <div className={`bg-white w-full relative z-10 px-4 transition-all duration-300 ease-in-out ${
          isScrolled
            ? "h-[14px] min-h-[14px] pt-0 pb-0 overflow-hidden"
            : (isSearchDropdownOpen && searchQuery.trim() ? "overflow-visible max-h-[65px] pt-[12px] pb-3" : "overflow-hidden max-h-[65px] pt-[12px] pb-3")
        }`}>
          <div className={`w-full flex items-start transition-all duration-200 ${
            isScrolled ? "opacity-0 -translate-y-2 pointer-events-none" : "opacity-100 translate-y-0"
          }`}>
            <div style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.05))" }} className="w-full relative">
              {/* Green Border Wrapper */}
              <div 
                className="w-full bg-[var(--brand-green-dark)]/60 p-[1px]"
                style={{
                  clipPath:
                    "polygon(12px 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0% 50%)",
                }}
              >

                <div
                  className="w-full bg-white flex items-center pl-4 pr-1.5 py-1.5"
                  style={{
                    clipPath:
                      "polygon(11px 0%, calc(100% - 11px) 0%, 100% 50%, calc(100% - 11px) 100%, 11px 100%, 0% 50%)",
                  }}
                >

                  <Search
                    size={14}
                    className="text-[var(--brand-green-dark)] mr-2 shrink-0 opacity-80"
                  />

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsSearchDropdownOpen(true);
                    }}
                    onFocus={() => setIsSearchDropdownOpen(true)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search for delicious food..."
                    className="bg-transparent appearance-none border-none outline-none text-[11px] font-medium w-full text-gray-700 placeholder:text-gray-400"
                  />

                  <button
                    type="button"
                    onClick={() => handlePerformSearch()}
                    className="bg-[var(--brand-green-dark)] hover:bg-[var(--brand-gold)] transition-colors w-8 h-7 flex items-center justify-center shrink-0 ml-1 cursor-pointer"
                    style={{
                      clipPath:
                        "polygon(6px 0%, calc(100% - 6px) 0%, 100% 50%, calc(100% - 6px) 100%, 6px 100%, 0% 50%)",
                    }}
                  >
                    <ArrowRight
                      size={14}
                      className="text-[#F4F1EA]"
                    />
                  </button>

                </div>
              </div>

              {/* Mobile Search Dropdown */}
              <HeaderSearchDropdown
                searchQuery={searchQuery}
                isOpen={isSearchDropdownOpen && Boolean(searchQuery.trim())}
                onClose={() => setIsSearchDropdownOpen(false)}
                className="w-full left-0 right-0 top-full mt-2"
              />
            </div>
          </div>
        </div>

        {!storeStatus.loading && !storeStatus.isOpen && (
          <div ref={mobileClosedRef} className="bg-rose-700 text-white text-[11px] py-1.5 px-3 flex items-center justify-center gap-1.5 font-bold tracking-wide text-center border-t border-rose-800">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />
            <span className="leading-tight">
              {storeStatus.isTemporarilyPaused
                ? "⏸️ High order volume • Ordering temporarily paused (resuming shortly)"
                : `🔴 Online Ordering Paused (Store Closed)${storeStatus.formattedHoursText ? ` • ${storeStatus.formattedHoursText}` : ""}`}
            </span>
          </div>
        )}
      </header>

      {closedBannerHeight > 0 && (
        <div style={{ height: closedBannerHeight }} aria-hidden="true" />
      )}

      {/* =========================================
          MOBILE BOTTOM NAVIGATION
          ========================================= */}

      {!["/cart", "/address", "/payment"].some((p) => pathname?.startsWith(p)) && (
      <div
        className={`fixed bottom-3 left-2 right-2 z-50 md:hidden transition-transform duration-500 ease-in-out ${
          isScrolled ? "translate-y-[150%]" : "translate-y-0"
        }`}
        style={{
          filter:
            "drop-shadow(0px 8px 24px rgba(0,0,0,0.15))",
        }}
      >

        <div
          className="w-full bg-[var(--brand-green-dark)]/25 p-[1px]"
          style={{
            clipPath:
              "polygon(16px 0%, calc(100% - 16px) 0%, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0% 50%)",
          }}
        >

          <div
            className="w-full bg-[#F4F1EA] flex items-center justify-between p-1"
            style={{
              clipPath:
                "polygon(15px 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 15px 100%, 0% 50%)",
            }}
          >

            {mobileNavLinks.map(
              (item) => {

                const isActive =
                  pathname === item.path;

                const Icon = isActive
                  ? item.activeIcon
                  : item.icon;

                const iconProps =
                  item.isLucide
                    ? {
                        fill: isActive
                          ? "currentColor"
                          : "none",
                      }
                    : {};

                const navContent = (
                  <>
                    <div
                      className={`transition-transform duration-300 ${
                        isActive
                          ? "text-[var(--brand-gold)]"
                          : "text-black"
                      }`}
                    >
                      <Icon
                        size={20}
                        {...iconProps}
                      />
                    </div>

                    <span
                      className={`text-[8px] mt-0.5 tracking-wide font-black transition-colors uppercase ${
                        isActive
                          ? "text-[#F4F1EA]"
                          : "text-black"
                      }`}
                    >
                      {item.name}
                    </span>
                  </>
                );

                if (item.name === "Profile") {
                  const targetHref = isLoggedIn
                    ? "/profile"
                    : "/login?redirect=/profile";

                  return (
                    <Link
                      key={item.path}
                      href={targetHref}
                      prefetch={true}
                      aria-label="Profile"
                      style={
                        isActive
                          ? {
                              clipPath:
                                "polygon(15px 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 15px 100%, 0% 50%)",
                            }
                          : {}
                      }
                      className={`relative flex flex-col items-center justify-center w-[24%] py-1.5 transition-all duration-300 ${
                        isActive
                          ? "bg-[var(--brand-green-dark)]"
                          : "bg-transparent hover:bg-gray-200/50"
                      }`}
                    >
                      {navContent}
                    </Link>
                  );
                }

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    style={
                      isActive
                        ? {
                            clipPath:
                              "polygon(15px 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 15px 100%, 0% 50%)",
                          }
                        : {}
                    }
                    className={`relative flex flex-col items-center justify-center w-[24%] py-1.5 transition-all duration-300 ${
                      isActive
                        ? "bg-[var(--brand-green-dark)]"
                        : "bg-transparent hover:bg-gray-200/50"
                    }`}
                  >
                    {navContent}
                  </Link>
                );
              }
            )}

          </div>
        </div>
      </div>
      )}

      {/* =========================================
          RESERVATION MODAL
          ========================================= */}

      <ReservationModal
        isOpen={isReservationOpen}
        onClose={() =>
          setIsReservationOpen(false)
        }
      />
    </>
  );
}