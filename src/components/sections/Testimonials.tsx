"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Testimonial } from "@/types";
import SectionHeader from "../ui/SectionHeader";

interface TestimonialsProps {
  testimonials: Testimonial[];
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function FeaturedTestimonial({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className="surface-card flex h-full min-h-0 flex-col gap-5 p-5 sm:p-8">
      <div className="relative min-h-0 flex-1">
        <blockquote tabIndex={0} className="h-full max-w-3xl overflow-y-auto overscroll-contain pb-14 pr-2 font-body text-base leading-relaxed text-on-surface sm:text-lg">
          {testimonial.text.replace(/—/g, "-")}
        </blockquote>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-surface-container-low via-surface-container-low/70 to-transparent"
          aria-hidden="true"
        />
      </div>
      <div className="mt-auto flex flex-shrink-0 items-center gap-3">
        <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-surface-container-high">
          <Image
            src={testimonial.avatar}
            alt=""
            fill
            className="object-cover"
            sizes="40px"
            unoptimized
          />
        </div>
        <div className="min-w-0">
          <a
            href={testimonial.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate font-headline text-sm font-semibold text-on-surface transition-colors hover:text-primary"
          >
            {testimonial.name.trim()}
          </a>
          <p className="truncate font-label text-xs text-content-muted">
            {testimonial.destination} · {formatDate(testimonial.date)}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function Testimonials({ testimonials }: TestimonialsProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const isPaused = isInteracting || isManuallyPaused;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const activeTestimonial = testimonials[activeIdx] ?? testimonials[0];

  useEffect(() => {
    if (shouldReduceMotion || isPaused || testimonials.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIdx((current) => (current + 1) % testimonials.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [isPaused, shouldReduceMotion, testimonials.length]);

  return (
    <section
      id="testimonials"
      className="section-base"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocus={() => setIsInteracting(true)}
      onBlur={() => setIsInteracting(false)}
    >
      <SectionHeader
        label="Social proof"
        title="Notes from the work"
        description="A few words from people who have seen the systems up close."
      />

      {!activeTestimonial ? (
        <p className="font-body text-sm text-on-surface-variant">New references are on the way.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:h-[30rem] lg:grid-cols-12 lg:grid-rows-1">
          <div className="min-h-0 lg:col-span-7">
            <div className="h-[28rem] lg:h-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full min-h-0"
                >
                  <FeaturedTestimonial testimonial={activeTestimonial} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex h-full min-h-0 flex-col lg:col-span-5">
            <div className="mb-2 flex min-h-11 flex-shrink-0 items-center justify-between gap-3">
              <h3 className="font-headline text-sm font-semibold tracking-tight text-on-surface">More notes</h3>
              <button
                type="button"
                onClick={() => setIsManuallyPaused((paused) => !paused)}
                aria-pressed={isManuallyPaused}
                aria-label={isManuallyPaused ? "Resume notes rotation" : "Pause notes rotation"}
                className="interactive-surface flex min-h-11 items-center gap-1.5 rounded-lg px-3 font-label text-xs font-medium text-content-muted hover:text-on-surface motion-reduce:hidden"
              >
                <Icon icon={isManuallyPaused ? "ion:play" : "ion:pause"} width={13} />
                {isManuallyPaused ? "Play" : "Pause"}
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
              {testimonials.map((testimonial, index) => (
                <button
                  key={testimonial.name}
                  type="button"
                  aria-pressed={index === activeIdx}
                  onClick={() => setActiveIdx(index)}
                  className={`interactive-surface group flex min-h-14 w-full flex-shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left ${
                    index === activeIdx
                      ? "bg-surface-container"
                      : "bg-surface-container-low hover:bg-surface-container"
                  }`}
                >
                  <div className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded-full bg-surface-container-high">
                    <Image
                      src={testimonial.avatar}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="32px"
                      unoptimized
                    />
                  </div>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-headline text-sm font-semibold text-on-surface transition-colors group-hover:text-primary group-focus-visible:text-primary">
                      {testimonial.name.trim()}
                    </span>
                    <span className="block truncate font-label text-xs text-content-muted">
                      {testimonial.destination.replace(/—/g, "-")}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
