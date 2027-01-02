"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { subscribeEmail } from "@/lib/subscribe";
import { track } from "@/lib/mixpanel";
import ConfirmEmail from "@/components/ui/ConfirmEmail";
import Turnstile from "@/components/ui/Turnstile";
import { usePathname } from "next/navigation";

const LS_SUBSCRIBED = "nl-subscribed";
const LS_SEEN_AT = "nl-fullscreen-seen-at";
const ONE_MONTH_MS = 30 * 24 * 60 * 60 * 1000;

type Stage = "hidden" | "visible" | "confirm" | "loading" | "success" | "error";

interface NewsletterFullscreenProps {
  name: string;
  avatarUrl: string;
}

function readStorage(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}

export default function NewsletterFullscreen({
  name,
  avatarUrl,
}: NewsletterFullscreenProps) {
  const [stage, setStage] = useState<Stage>("hidden");
  const [email, setEmail] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const emailId = useId();
  const errorId = useId();
  const shouldReduceMotion = useReducedMotion() ?? false;
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    if (readStorage(LS_SUBSCRIBED)) return;
    const seenAt = readStorage(LS_SEEN_AT);
    if (seenAt) {
      const elapsed = Date.now() - Number(seenAt);
      if (elapsed < ONE_MONTH_MS) return;
    }
    const timer = window.setTimeout(() => {
      setStage("visible");
      track("Newsletter Prompt Shown", { source: "fullscreen" });
    }, 2000);
    return () => {
      window.clearTimeout(timer);
      setStage("hidden");
    };
  }, [pathname]);

  const dismiss = useCallback(() => {
    writeStorage(LS_SEEN_AT, String(Date.now()));
    track("Newsletter Prompt Dismissed", { source: "fullscreen", after_signup: stage === "success" });
    setStage("hidden");
  }, [stage]);

  const isOpen =
    pathname === "/" &&
    (stage === "visible" ||
      stage === "confirm" ||
      stage === "loading" ||
      stage === "success" ||
      stage === "error");

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled]), input:not([disabled]), a[href]",
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [dismiss, isOpen]);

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
      const res = await subscribeEmail(email, form, "fullscreen");
      if (res.ok) {
        writeStorage(LS_SUBSCRIBED, "1");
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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
        >
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label="Close newsletter signup"
            className="absolute inset-0 cursor-default bg-surface-container-lowest/95"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={stage === "success" ? "Newsletter signup" : undefined}
            aria-labelledby={stage === "success" ? undefined : titleId}
            className="relative w-full max-w-md"
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.25,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={dismiss}
              className="absolute -right-1 -top-12 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-content-muted transition-colors hover:bg-surface-container hover:text-on-surface"
              aria-label="Close newsletter signup"
            >
              <Icon icon="ion:close" width={20} aria-hidden="true" />
            </button>

            {stage === "success" ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Icon
                    icon="ion:mail-unread"
                    width={28}
                    className="text-primary"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="mb-2 font-headline text-2xl font-bold tracking-tighter text-on-surface">
                  You&apos;re in
                </h2>
                <p className="mb-6 font-body text-sm text-on-surface-variant">
                  A welcome note is on its way to your inbox.
                </p>
                <button
                  type="button"
                  onClick={dismiss}
                  className="btn-ghost text-sm"
                >
                  Continue to site
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="relative mx-auto mb-5 h-20 w-20 overflow-hidden rounded-full ring-2 ring-primary/20 ring-offset-2 ring-offset-surface-container-lowest">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="80px"
                      unoptimized
                    />
                  ) : null}
                </div>

                <p className="mb-1 font-headline text-sm font-semibold tracking-tight text-on-surface">
                  {name}
                </p>
                <p className="mb-6 font-label text-xs text-content-muted">
                  writes about backend systems
                </p>

                <h2
                  id={titleId}
                  className="mb-3 font-headline text-2xl font-bold leading-[1.15] tracking-tighter text-on-surface sm:text-3xl"
                >
                  Lessons from systems that stay up
                  <span className="text-secondary">.</span>
                </h2>
                <p className="mx-auto mb-8 max-w-sm font-body text-sm leading-relaxed text-on-surface-variant">
                  Fintech, distributed systems, and production engineering. One
                  useful dispatch at a time. Subscribe to get the password and
                  read the next post early.
                </p>

                {stage === "error" && errMsg && (
                  <p
                    id={errorId}
                    role="alert"
                    className="mb-4 font-body text-sm text-error"
                  >
                    {errMsg}
                  </p>
                )}

                <form
                  className="mx-auto max-w-sm"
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
                      className="form-control min-w-0 flex-1"
                    />
                    <button
                      type="submit"
                      className="btn-primary flex-shrink-0"
                    >
                      Subscribe
                    </button>
                  </div>
                  {confirming && (
                    <ConfirmEmail
                      email={email}
                      inputId={emailId}
                      loading={stage === "loading"}
                      onEdit={() => setStage("visible")}
                    />
                  )}
                  <Turnstile action="newsletter" />
                </form>

                <button
                  type="button"
                  onClick={dismiss}
                  className="mt-6 min-h-11 font-body text-xs text-content-muted transition-colors hover:text-on-surface"
                >
                  No thanks
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
