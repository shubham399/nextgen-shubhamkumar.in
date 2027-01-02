"use client";

import { useBrowserValue } from "@/lib/useBrowserValue";

const OPTIONS: Intl.DateTimeFormatOptions = {
  month: "long",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
};

// The server has no idea where the reader is, so it prints UTC and the browser swaps in local time.
export default function LocalDateTime({ time }: { time: number }) {
  const text = useBrowserValue(
    () => new Intl.DateTimeFormat("en-US", OPTIONS).format(time),
    new Intl.DateTimeFormat("en-US", { ...OPTIONS, timeZone: "UTC" }).format(time),
  );
  return <time dateTime={new Date(time).toISOString()}>{text}</time>;
}
