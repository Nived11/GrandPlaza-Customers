"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import EmpireLoader from "./EmpireLoader";

/** Shows the loader from the moment a link is clicked until the new page is on screen. */
export default function NavigationLoader() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [isLoading, setIsLoading] = useState(false);

  // The address changed: the new page has arrived
  useEffect(() => {
    setIsLoading(false);
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element;
      const link = target.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      // A button inside a card link (add to cart, favourite) does not open the link
      const button = target.closest("button");
      if (button && link.contains(button)) return;

      const next = new URL(link.href, window.location.href);
      if (next.origin !== window.location.origin) return;
      if (next.pathname === window.location.pathname && next.search === window.location.search) return;
      setIsLoading(true);
    };
    const stop = () => setIsLoading(false);

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", stop);
    window.addEventListener("pageshow", stop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", stop);
      window.removeEventListener("pageshow", stop);
    };
  }, []);

  // Never leave the screen covered if a navigation fails
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setIsLoading(false), 12000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  return isLoading ? <EmpireLoader /> : null;
}
