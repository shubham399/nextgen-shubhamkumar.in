"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { subscribeEmail } from "@/lib/subscribe";
import ConfirmEmail from "@/components/ui/ConfirmEmail";
import Turnstile from "@/components/ui/Turnstile";

type Stage = "idle" | "confirm" | "loading" | "error";

export default function NewsletterSubscribe() {
  const router = useRouter();
  const emailId = useId();
  const errorId = useId();
  const [stage, setStage] = useState<Stage>("idle");
  const [email, setEmail] = useState("");
  const [errMsg, setErrMsg] = useState("");

  const confirming = stage === "confirm" || stage === "loading";

  const subscribe = async (form: HTMLFormElement) => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrMsg("Enter a valid email address.");
      setStage("error");
      return;
    }
    setErrMsg("");
    if (stage !== "confirm") {
      setStage("confirm");
      return;
    }
    setStage("loading");
    try {
      const res = await subscribeEmail(email, form, "newsletter_page");
      if (res.ok) {
        router.push("/newsletter/welcome");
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
        <div className={`${confirming ? "hidden" : "flex"} flex-col gap-2 sm:flex-row`}>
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
            aria-invalid={stage === "error"}
            aria-describedby={stage === "error" ? errorId : undefined}
            className="form-control min-h-11 flex-1 rounded-lg px-4 py-3 text-base sm:text-sm"
          />
          <button
            type="submit"
            className="btn-primary min-h-11 flex-shrink-0 justify-center"
          >
            <Icon icon="ion:arrow-forward" width={16} aria-hidden="true" />
            Subscribe
          </button>
        </div>
        {confirming && (
          <ConfirmEmail
            email={email}
            inputId={emailId}
            loading={stage === "loading"}
            onEdit={() => setStage("idle")}
          />
        )}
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
