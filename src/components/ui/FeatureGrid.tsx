import { Icon } from "@iconify/react";
import AnimateOnScroll from "./AnimateOnScroll";

interface FeatureGridProps {
  items: { title: string; description: string; icon: string }[];
  className: string;
}

export default function FeatureGrid({ items, className }: FeatureGridProps) {
  return (
    <AnimateOnScroll className={`surface-card grid gap-px overflow-hidden ${className}`}>
      {items.map((item) => (
        <div key={item.title} className="flex gap-4 p-5 ring-1 ring-divider/60 sm:p-6">
          <Icon icon={item.icon} width={20} className="mt-0.5 shrink-0 text-content-subtle" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-headline text-base font-semibold tracking-tight text-on-surface">{item.title}</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-content-muted">{item.description}</p>
          </div>
        </div>
      ))}
    </AnimateOnScroll>
  );
}
