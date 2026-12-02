"use client";

import { useId, useState } from "react";
import { Icon } from "@iconify/react";
import { subscribeEmail } from "@/lib/subscribe";
import Turnstile from "@/components/ui/Turnstile";

type Stage = "idle" | "loading" | "success" | "error";

export default function NewsletterSubscribe() {
  const emailId = useId();
  const errorId = useId();
  const [stage, setStage] = useState<Stage>("idle");
  const [email, setEmail] = useState("");
  const [errMsg, setErrMsg] = useState("");

  const subscribe = async (form: HTMLFormElement) => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrMsg("Enter a valid email address.");
      setStage("error");
      return;
    }
    setStage("loading");
    setErrMsg("");
    try {
      const res = await subscribeEmail(email, form, "newsletter_page");
      if (res.ok) {
        setStage("success");
        return;
      }
      const data = await res.json();
      throw new Error(data.error || "Subscription failed. Try again.");
    } catch (err) {
      setErrMsg(
        err instanceof Error ? err.message : "Subscription failed. Try again.",
      );
      setStage("error");
    }
  };

  if (stage === "success") {
    return (
      <div
        className="mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-surface-container-low p-5"
        role="status"
      >
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon
            icon="ion:mail-unread"
            width={22}
            className="text-primary"
            aria-hidden="true"
          />
        </div>
        <div>
          <p className="font-headline text-sm font-semibold text-on-surface">
            Check your inbox.
          </p>
          <p className="font-body text-xs text-on-surface-variant">
            Click the link in the email to confirm. It works for 7 days.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void subscribe(event.currentTarget);
        }}
      >
        <input
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <label htmlFor={emailId} className="sr-only">
          Email address
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com…"
            required
            disabled={stage === "loading"}
            aria-invalid={stage === "error"}
            aria-describedby={stage === "error" ? errorId : undefined}
            className="form-control min-h-11 flex-1 rounded-lg px-4 py-3 text-base sm:text-sm disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={stage === "loading"}
            className="btn-primary min-h-11 flex-shrink-0 justify-center disabled:opacity-50"
          >
            {stage === "loading" ? (
              <Icon
                icon="ion:loader"
                width={16}
                className="animate-spin"
                aria-label="Subscribing"
              />
            ) : (
              <Icon icon="ion:arrow-forward" width={16} aria-hidden="true" />
            )}
            {stage === "loading" ? "Subscribing…" : "Subscribe"}
          </button>
        </div>
        <Turnstile action="newsletter" />
      </form>
      {stage === "error" && (
        <p
          id={errorId}
          className="mt-2 text-center font-body text-xs text-error"
          role="alert"
        >
          {errMsg}
        </p>
      )}
      <p className="mt-2 text-center font-body text-xs text-content-muted">
        No spam. Unsubscribe anytime.
      </p>
    </div>
  );
}
