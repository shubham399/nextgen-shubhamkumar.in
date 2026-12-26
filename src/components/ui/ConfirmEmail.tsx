"use client";

import { useEffect, useId, useRef } from "react";

// Yes/no check shown inside a newsletter form before saving, to catch typos. "Yes" submits the form.
// Hide the email row while this shows, but keep Turnstile mounted so its token stays in the form.
export default function ConfirmEmail({
  email,
  inputId,
  loading,
  onEdit,
}: {
  email: string;
  inputId: string;
  loading: boolean;
  onEdit: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const textId = useId();

  // Focus the panel, not "Yes", so a double Enter in the email box cannot skip the check.
  useEffect(() => ref.current?.focus(), []);

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={-1}
      aria-labelledby={textId}
      className="text-left focus:outline-none"
    >
      <p id={textId} className="mb-4 font-body text-sm text-on-surface-variant">
        Is this email correct?
        <span className="mt-1 block break-all font-headline text-lg font-semibold text-on-surface">
          {email}
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Subscribing…" : "Yes, subscribe"}
        </button>
        <button
          type="button"
          disabled={loading}
          className="btn-ghost"
          onClick={() => {
            onEdit();
            requestAnimationFrame(() =>
              document.getElementById(inputId)?.focus(),
            );
          }}
        >
          No, change it
        </button>
      </div>
    </div>
  );
}
