import { Icon } from "@iconify/react";

export interface Stat {
  label: string;
  value: string;
  sub?: string;
  icon?: string;
  href?: string;
  valueClass?: string;
}

// Dividers are drawn by each cell, not by the container background, so a short last row stays clean.
export default function StatGrid({ stats, className }: { stats: Stat[]; className: string }) {
  return (
    <dl className={`surface-card grid gap-px overflow-hidden ${className}`}>
      {stats.map(({ label, value, sub, icon, href, valueClass = "text-on-surface" }) => (
        <div
          key={label}
          className={`relative flex min-w-0 flex-col p-4 ring-1 ring-divider/60 sm:px-6 ${href ? "interactive-surface" : ""}`}
        >
          <dt className="flex items-center gap-1.5 font-label text-xs font-medium text-content-muted">
            {icon && <Icon icon={icon} width={14} className="shrink-0 text-content-subtle" aria-hidden="true" />}
            {label}
          </dt>
          <dd className={`mt-1 break-words font-headline text-2xl font-bold tracking-tight ${valueClass}`}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus-ring"
              >
                {value}
              </a>
            ) : (
              value
            )}
          </dd>
          {sub && <dd className="mt-0.5 font-label text-xs text-content-subtle">{sub}</dd>}
        </div>
      ))}
    </dl>
  );
}
