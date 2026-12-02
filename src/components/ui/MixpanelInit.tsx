"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { initMixpanel, track, trackEngagement } from "@/lib/mixpanel";

export default function MixpanelInit() {
  const pathname = usePathname();

  useEffect(initMixpanel, []);

  // Core Web Vitals per page (LCP, CLS, INP, FCP, TTFB).
  useReportWebVitals((metric) => {
    track("Web Vital", {
      name: metric.name,
      value: Math.round(
        metric.name === "CLS" ? metric.value * 1000 : metric.value,
      ),
      rating: metric.rating,
      page: window.location.pathname,
    });
  });

  // Visible time and deepest scroll on each page, sent on route change or when the tab is hidden.
  useEffect(() => {
    let visibleMs = 0;
    let since = document.visibilityState === "visible" ? performance.now() : 0;
    let maxScroll = 0;

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.round((window.scrollY / max) * 100) : 100;
      if (pct > maxScroll) maxScroll = Math.min(pct, 100);
    };
    const flush = () => {
      if (since) visibleMs += performance.now() - since;
      since = 0;
      trackEngagement(pathname, visibleMs, maxScroll);
      visibleMs = 0;
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else since = performance.now();
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      flush();
    };
  }, [pathname]);

  return null;
}
