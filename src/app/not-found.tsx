import Image from "next/image";
import Link from "next/link";
import { Home, UtensilsCrossed } from "lucide-react";

export default function NotFound() {
  return (
    <div className="empire-geometric-bg min-h-[100dvh] flex flex-col items-center justify-center text-center px-6 py-10">
      <Image
        src="/empiregoldlogo.webp"
        alt="Empire Plaza"
        width={220}
        height={90}
        priority
        className="w-40 sm:w-48 h-auto object-contain"
      />

      <div className="mt-8 flex items-center justify-center gap-3 sm:gap-5 text-brand-gold">
        <span className="text-8xl sm:text-9xl font-extrabold leading-none">4</span>
        {/* The zero is an empty plate */}
        <span className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-brand-cream-soft border-[6px] border-brand-gold shadow-2xl flex items-center justify-center">
          <span className="absolute inset-2.5 rounded-full border-2 border-brand-gold/30" />
          <UtensilsCrossed className="w-10 h-10 sm:w-14 sm:h-14 text-brand-green-dark" strokeWidth={1.75} />
        </span>
        <span className="text-8xl sm:text-9xl font-extrabold leading-none">4</span>
      </div>

      <h1 className="mt-8 text-2xl sm:text-3xl font-bold text-white">
        This dish isn&apos;t on our menu
      </h1>
      <p className="mt-3 max-w-sm text-sm sm:text-base text-brand-cream/80">
        The page you are looking for doesn&apos;t exist or has moved. But the food is still hot!
      </p>

      <div className="mt-8 w-full max-w-xs sm:max-w-md flex flex-col sm:flex-row gap-3">
        <Link
          href="/menu"
          className="flex-1 flex items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 text-sm font-bold text-brand-green-dark transition hover:brightness-110 active:scale-95"
        >
          <UtensilsCrossed size={17} />
          Browse Menu
        </Link>
        <Link
          href="/"
          className="flex-1 flex items-center justify-center gap-2 rounded-full border border-brand-gold/50 px-6 py-3.5 text-sm font-bold text-brand-cream transition hover:bg-white/10 active:scale-95"
        >
          <Home size={17} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
