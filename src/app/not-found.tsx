"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";
import { useEffect } from "react";
import { track } from "@/lib/mixpanel";

const QUICK_LINKS = [
  { label: "Home", href: "/", icon: "ion:home-outline", desc: "Back to the start" },
  { label: "Blog", href: "/blogs", icon: "ion:newspaper-outline", desc: "Latest posts" },
  { label: "Consulting", href: "/consulting", icon: "ion:briefcase-outline", desc: "Work together" },
  { label: "Contact", href: "/#contact", icon: "ion:mail-outline", desc: "Get in touch" },
];

export default function NotFound() {
  useEffect(
    () =>
      track("Page Not Found", {
        path: window.location.pathname,
        referrer: document.referrer || null,
      }),
    [],
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <main id="main-content" tabIndex={-1} className="section-base flex min-h-screen flex-col justify-center">
        <p className="signal-label mb-3">404</p>
        <h1 className="font-headline text-4xl font-bold tracking-tighter text-on-surface sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-3 font-body text-base leading-relaxed text-on-surface-variant">
          This page doesn&apos;t exist or was moved. Pick a destination below.
        </p>
        <nav aria-label="Suggested pages" className="surface-card mt-10 grid gap-px overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-start gap-4 p-5 ring-1 ring-divider/60 transition-colors hover:bg-surface-container focus-visible:-outline-offset-2 sm:p-6"
            >
              <Icon icon={link.icon} width={20} className="mt-0.5 shrink-0 text-content-subtle" aria-hidden="true" />
              <span>
                <span className="block font-headline text-base font-semibold tracking-tight text-on-surface transition-colors group-hover:text-primary">
                  {link.label}
                </span>
                <span className="mt-1 block font-body text-sm text-content-muted">{link.desc}</span>
              </span>
            </Link>
          ))}
        </nav>
      </main>
    </>
  );
}
