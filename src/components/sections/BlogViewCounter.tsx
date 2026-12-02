"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import { hasViewed, markViewed } from "@/lib/cookies";
import { track } from "@/lib/mixpanel";

interface BlogViewCounterProps {
  slug: string;
  // Extra post details sent with the "Blog Post Viewed" event.
  meta?: Record<string, unknown>;
}

export default function BlogViewCounter({ slug, meta }: BlogViewCounterProps) {
  const totalRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    function animateNumber(
      start: number,
      end: number,
      duration: number,
      element: HTMLElement
    ) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        element.textContent = end.toLocaleString();
        return;
      }
      const startTime = performance.now();
      const difference = end - start;

      function easeOutCubic(t: number) {
        return 1 - Math.pow(1 - t, 3);
      }

      function update(currentTime: number) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutCubic(progress);
        const currentNumber = Math.round(start + difference * easedProgress);
        element.textContent = currentNumber.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(update);
        }
      }

      requestAnimationFrame(update);
    }

    async function updateViewCount() {
      const alreadyViewed = hasViewed(slug);
      track("Blog Post Viewed", { slug, first_view: !alreadyViewed, ...meta });
      const url = alreadyViewed ? `/api/hit/${slug}?readonly=true` : `/api/hit/${slug}`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        const total = data.total;

        if (totalRef.current) {
          if (typeof total !== "number" || total === 0) {
            totalRef.current.textContent = "N/A";
          } else {
            totalRef.current.textContent = "0";
            animateNumber(0, total, 1000, totalRef.current);
          }
        }

        if (!alreadyViewed && res.ok) markViewed(slug);
      } catch {
        if (totalRef.current) {
          totalRef.current.textContent = "N/A";
        }
      }
    }

    updateViewCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- meta is static per page
  }, [slug]);

  return (
    <span className="inline-flex items-center gap-1 font-label text-xs text-content-muted">
      <Icon icon="ion:eye-outline" width={13} />
      <span className="tabular-nums">
        <span ref={totalRef}><span className="animate-pulse">…</span></span>
      </span>
    </span>
  );
}
