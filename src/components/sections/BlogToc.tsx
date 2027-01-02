"use client";

import { useState, useEffect } from "react";
import type { TableOfContentsItem } from "@wisp-cms/table-of-content";

export default function BlogToc({ items }: { items: TableOfContentsItem[] }) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -60% 0px" }
    );

    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label="On this page" className="lg:sticky lg:top-32">
      <h3 className="mb-4 font-headline text-sm font-semibold tracking-tight text-on-surface">
        On this page
      </h3>
      <div className="space-y-1 border-l border-outline-variant">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={activeId === item.id ? "location" : undefined}
            className={`-ml-px block break-words border-l font-body text-sm transition-colors duration-200 py-1 ${
              activeId === item.id
                ? "border-primary text-primary"
                : "border-transparent text-content-subtle hover:text-on-surface-variant"
            }`}
            style={{ paddingLeft: `${Math.max(item.level - 1, 1) * 12}px` }}
          >
            {item.text}
          </a>
        ))}
      </div>
    </nav>
  );
}
