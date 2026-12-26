"use client";

import { useId, useState } from "react";
import { Icon } from "@iconify/react";
import { subscribeEmail } from "@/lib/subscribe";
import ConfirmEmail from "@/components/ui/ConfirmEmail";
import Turnstile from "@/components/ui/Turnstile";
import { GetCtasResult } from "@/lib/wisp";

type Stage = "idle" | "confirm" | "loading" | "success" | "error";

type Props = {
  cta?: GetCtasResult["ctas"][0] | null;
};

export default function BlogCtaSection({ cta }: Props) {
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
      const res = await subscribeEmail(email, form, "blog_cta");
      if (res.ok) {
        setStage("success");
        return;
      }
      const data = await res.json();
      throw new Error(data.error || "Subscription failed. Try again.");
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Subscription failed. Try again.");
      setStage("error");
    }
  };

  const title = (cta?.title || "Stay in the loop").replace(/—/g, "-");
  const description = (cta?.description || "New posts and projects land in your inbox. No spam, no filler.").replace(/—/g, "-");

  return (
    <section className="section-base">
      <div className="rounded-2xl bg-surface-container p-8 sm:p-10">
        {stage === "success" ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
              <Icon icon="ion:mail-unread" width={28} className="text-primary" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-xl font-bold tracking-tighter text-on-surface">You&apos;re in.</h3>
            <p className="mt-2 max-w-md font-body text-sm text-on-surface-variant">A welcome note is on its way to your inbox.</p>
            <button
              type="button"
              onClick={() => { setStage("idle"); setEmail(""); }}
              className="btn-ghost mt-4"
            >
              Subscribe another email
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="signal-label mb-4">Wednesday & Sunday</p>
              <h3 className="font-headline text-2xl font-bold tracking-tighter text-on-surface">{title}</h3>
              <p className="mt-2 max-w-md font-body text-sm leading-relaxed text-on-surface-variant">{description}</p>
            </div>

            <form
              className="w-full"
              onSubmit={(event) => {
                event.preventDefault();
                void subscribe(event.currentTarget);
              }}
            >
              <input name="company" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <label htmlFor={emailId} className="sr-only">Email address</label>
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
                  className="form-control min-h-11 min-w-0 flex-1 rounded-lg bg-surface-container-high px-4 py-3 text-base sm:text-sm"
                />
                <button type="submit" className="btn-primary min-h-11 flex-shrink-0 justify-center">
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
              {stage === "error" && (
                <p id={errorId} role="alert" className="mt-2 font-body text-xs text-error">{errMsg}</p>
              )}
              <p className="mt-2 font-body text-xs text-content-muted">No spam. Unsubscribe anytime.</p>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
