"use client";

import { useEffect } from "react";
import { hasViewed, markViewed } from "@/lib/cookies";
import { track } from "@/lib/mixpanel";

interface BlogViewCounterProps {
  slug: string;
  // Extra post details sent with the "Blog Post Viewed" event.
  meta?: Record<string, unknown>;
}

export default function BlogViewCounter({ slug, meta }: BlogViewCounterProps) {
  useEffect(() => {
    // Mixpanel only, no server call, so a blog view costs no function run.
    const alreadyViewed = hasViewed(slug);
    track("Blog Post Viewed", { slug, first_view: !alreadyViewed, ...meta });
    if (!alreadyViewed) markViewed(slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- meta is static per page
  }, [slug]);

  return null;
}
