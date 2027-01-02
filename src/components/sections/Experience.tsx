import type { Experience } from "@/types";
import SectionHeader from "../ui/SectionHeader";
import AnimateOnScroll from "../ui/AnimateOnScroll";
import { StaggerContainer, StaggerItem } from "../ui/AnimateOnScroll";
import CompanyLogo from "../ui/CompanyLogo";
import { UTMLink } from "../ui/UTMLink";

interface ExperienceProps {
  experiences: Experience[];
}

export default function ExperienceSection({ experiences }: ExperienceProps) {
  const visible = experiences.filter((e) => !e.skip);

  return (
    <section id="experience" className="section-base">
      <SectionHeader
        label="Work history"
        title="A record of production work"
      />

      <StaggerContainer className="flex flex-col">
        {visible.map((exp, idx) => (
          <StaggerItem key={exp.title}>
            <div className="relative flex gap-6">
              {/* Logo and timeline line */}
              <div className="hidden sm:flex flex-col items-center">
                <CompanyLogo company={exp.company} src={exp.logo} />
                {idx < visible.length - 1 && <div className="w-px flex-1 bg-surface-container-highest" />}
              </div>

              {/* Card */}
              <div className="surface-card mb-4 min-w-0 flex-1 p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {/* Mobile logo */}
                      <span className="sm:hidden">
                        <CompanyLogo company={exp.company} src={exp.logo} />
                      </span>
                      <UTMLink
                        href={exp.link}
                        className="font-headline text-lg font-bold tracking-tight text-on-surface transition-colors hover:text-primary"
                      >
                        {exp.company}
                      </UTMLink>
                    </div>
                    <p className="font-body text-sm text-on-surface-variant">
                      {exp.title}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:text-right">
                    <span className="badge bg-surface-container text-on-surface-variant">
                      {exp.start} - {exp.end ?? "Present"}
                    </span>
                    {exp.badges.map((badge) => (
                      <span key={badge} className="badge bg-surface-container text-on-surface-variant">
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

                <ul className="flex flex-col gap-2">
                  {exp.description.map((point, i) => (
                    <li key={i} className="flex gap-2.5 items-start">
                      <span className="mt-[7px] w-1 h-1 rounded-full bg-content-subtle flex-shrink-0" />
                      <span className="font-body text-sm text-on-surface-variant leading-relaxed">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
