"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/mixpanel";

// Fires the event once when the reader scrolls to this marker (end of the article),
// with how long they had the page open.
export default function TrackReadEnd({
  event,
  props,
}: {
  event: string;
  props?: Record<string, unknown>;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = performance.now();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      track(event, {
        ...props,
        seconds_on_page: Math.round((performance.now() - start) / 1000),
      });
      observer.disconnect();
    });
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={ref} aria-hidden="true" />;
}
