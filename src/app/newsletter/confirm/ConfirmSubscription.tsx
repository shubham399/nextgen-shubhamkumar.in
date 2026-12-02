"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { track } from "@/lib/mixpanel";

type Stage = "idle" | "loading" | "done" | "error";

export default function ConfirmSubscription({ token }: { token: string }) {
  const [stage, setStage] = useState<Stage>(token ? "idle" : "error");
  const [errMsg, setErrMsg] = useState(
    token
      ? ""
      : "This link is missing its token. Open the link from the email again.",
  );

  const confirm = async () => {
    setStage("loading");
    try {
      const res = await fetch("/api/subscribe/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      track(res.ok ? "Newsletter Confirmed" : "Newsletter Confirm Failed", {
        status: res.status,
      });
      if (res.ok) {
        setStage("done");
        return;
      }
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Could not confirm. Try again.");
    } catch (err) {
      setErrMsg(
        err instanceof Error ? err.message : "Could not confirm. Try again.",
      );
      setStage("error");
    }
  };

  if (stage === "done") {
    return (
      <div role="status">
        <h1 className="mb-4 font-headline text-4xl font-bold tracking-tighter text-on-surface sm:text-5xl">
          You&apos;re in.
        </h1>
        <p className="mb-8 max-w-xl font-body text-base text-on-surface-variant">
          Subscription confirmed. A welcome note is on its way to your inbox.
        </p>
        <Link href="/blogs" className="btn-primary">
          Read the latest posts
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 font-headline text-4xl font-bold tracking-tighter text-on-surface sm:text-5xl">
        Confirm your subscription
      </h1>
      <p className="mb-8 max-w-xl font-body text-base text-on-surface-variant">
        One click and you&apos;re on the list. New posts every Wednesday and
        Sunday.
      </p>
      {stage === "error" ? (
        <div className="flex flex-col items-start gap-4">
          <p className="font-body text-sm text-error" role="alert">
            {errMsg}
          </p>
          <div className="flex gap-2">
            {token && (
              <button
                type="button"
                onClick={() => void confirm()}
                className="btn-primary"
              >
                Try again
              </button>
            )}
            <Link href="/newsletter" className="btn-ghost">
              Sign up again
            </Link>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void confirm()}
          disabled={stage === "loading"}
          className="btn-primary min-h-11 disabled:opacity-50"
        >
          {stage === "loading" ? (
            <Icon
              icon="ion:loader"
              width={16}
              className="animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Icon icon="ion:checkmark" width={16} aria-hidden="true" />
          )}
          {stage === "loading" ? "Confirming…" : "Confirm subscription"}
        </button>
      )}
    </div>
  );
}
