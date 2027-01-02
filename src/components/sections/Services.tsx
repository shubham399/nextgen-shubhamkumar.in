import type { Service } from "@/types";
import { Icon } from "@iconify/react";
import SectionHeader from "../ui/SectionHeader";
import { StaggerContainer, StaggerItem } from "../ui/AnimateOnScroll";

interface ServicesProps {
  services: Service[];
}

const FALLBACK_ICONS = ["mdi:server-network", "mdi:cash-multiple", "mdi:source-branch"];

function isValidIconifyName(name: string): boolean {
  return /^[a-z0-9-]+:.+$/i.test(name);
}

export default function Services({ services }: ServicesProps) {
  return (
    <section id="services" className="section-base">
      <SectionHeader
        label="Working together"
        title="The work I take on"
        description="Architecture, code review, and performance work for teams shipping critical paths."
      />

      <StaggerContainer className="surface-card divide-y divide-divider/60">
        {services.map((service, index) => (
          <StaggerItem key={service.title}>
            <article className="grid gap-x-6 gap-y-3 p-5 sm:p-6 lg:grid-cols-3">
              <div className="flex items-start gap-3">
                <Icon
                  icon={isValidIconifyName(service.icon) ? service.icon : FALLBACK_ICONS[index % FALLBACK_ICONS.length]}
                  width={20}
                  className="mt-1 shrink-0 text-content-subtle"
                  aria-hidden="true"
                />
                <h3 className="text-balance font-headline text-lg font-bold tracking-tight text-on-surface">
                  {service.title}
                </h3>
              </div>
              <p className="font-body text-sm leading-relaxed text-on-surface-variant lg:col-span-2">
                {service.description}
              </p>
            </article>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
