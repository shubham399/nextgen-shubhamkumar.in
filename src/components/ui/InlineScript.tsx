"use client";

// Runs while the page HTML loads. React warns about runnable scripts it creates in the browser,
// where they never run anyway, so there the tag is marked as plain text.
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
