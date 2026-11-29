"use client";

import { useEffect } from "react";
import { track } from "@/lib/mixpanel";

// Lets a server component fire a Mixpanel event, then drops the query flag that triggered it so a refresh does not re-fire.
export default function TrackOnMount({ event, props }: { event: string; props?: Record<string, unknown> }) {
  useEffect(() => {
    track(event, props);
    window.history.replaceState(null, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
