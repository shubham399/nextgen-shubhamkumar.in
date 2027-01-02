import type { Metadata } from "next";
import { getMe, getTestimonials, getSocials, getNav, getExperience, getContacts } from "@/lib/api";
import { getProof } from "@/lib/proof";
import Navigation from "@/components/sections/Navigation";
import Footer from "@/components/sections/Footer";
import SectionHeader from "@/components/ui/SectionHeader";
import AnimateOnScroll, { StaggerContainer, StaggerItem } from "@/components/ui/AnimateOnScroll";
import CompanyLogo from "@/components/ui/CompanyLogo";
import FeatureGrid from "@/components/ui/FeatureGrid";
import StatGrid from "@/components/ui/StatGrid";
import CTA from "@/components/sections/CTA";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { UTMLink } from "@/components/ui/UTMLink";
import Testimonials from "@/components/sections/Testimonials";
import Contact from "@/components/sections/Contact";

const CONSULTING_SERVICES = [
  {
    title: "System Architecture & Design",
    icon: "ion:layers-outline",
    description:
      "End-to-end system design for platforms processing millions of transactions. Architecture reviews, database modeling, API design, and scalability planning.",
  },
  {
    title: "Code Reviews & Quality",
    icon: "ion:code-slash-outline",
    description:
      "Deep-dive code reviews focused on correctness, performance, and maintainability. TypeScript, React, Node.js, Go, Python, and Haskell codebases.",
  },
  {
    title: "Performance Optimization",
    icon: "ion:flash-outline",
    description:
      "Identify and eliminate bottlenecks. Database query optimization, caching strategies, CDN configuration, bundle size reduction, and rendering performance.",
  },
  {
    title: "Cloud Infrastructure & DevOps",
    icon: "ion:cloud-outline",
    description:
      "Kubernetes cluster setup, CI/CD pipeline design, Terraform infrastructure-as-code, monitoring & observability stacks, and incident response planning.",
  },
  {
    title: "Growth & Product Engineering",
    icon: "ion:trending-up-outline",
    description:
      "Build growth loops, referral systems, SEO infrastructure, and product analytics. I've built systems that drove millions in revenue through engineering-led growth.",
  },
  {
    title: "Technical Strategy & Advisory",
    icon: "ion:compass-outline",
    description:
      "Fractional CTO/tech advisor for early-stage startups. Technology selection, team structuring, sprint planning, and helping non-technical founders make informed decisions.",
  },
];

const HONEST_BOUNDARIES = [
  {
    title: "No SEO agencies",
    icon: "ion:close-circle-outline",
    description: "I don't do keyword stuffing, backlink schemes, or content farms.",
  },
  {
    title: "No simple websites",
    icon: "ion:close-circle-outline",
    description: "Not building brochure sites or landing pages. I work on complex, high-impact technical problems.",
  },
  {
    title: "No overnight miracles",
    icon: "ion:close-circle-outline",
    description: "Good architecture takes time. If you need it yesterday, I'm not the right person.",
  },
  {
    title: "No full-time employment",
    icon: "ion:close-circle-outline",
    description: "I'm available as a consultant or advisor, not as a full-time employee.",
  },
];

const TARGET_AUDIENCES = [
  {
    title: "Early-stage startups",
    description: "Founders who need to make the right technical decisions before they become expensive mistakes.",
    icon: "ion:rocket-outline",
  },
  {
    title: "Growing product teams",
    description: "Teams scaling from MVP to millions of users who need architectural guidance and code quality.",
    icon: "ion:people-outline",
  },
  {
    title: "Non-technical founders",
    description: "Founders who need a trusted technical partner to evaluate their stack, team, and roadmap.",
    icon: "ion:bulb-outline",
  },
];

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Consulting — Shubham Kumar",
    description:
      "Ship faster with expert engineering guidance. System architecture, code reviews, performance optimization, cloud infrastructure, and technical strategy.",
  };
}

const PRICING = [
  {
    title: "Short Term",
    description: "Pay-as-you-go for quick problems, code reviews, or architecture calls.",
    features: ["1 hour free consultation", "Hourly billing", "No commitment"],
  },
  {
    title: "Discounted",
    description: "For startups and repeat clients who need ongoing support.",
    features: ["1 hour free consultation", "Discounted hourly rate", "Priority support"],
    popular: true,
  },
  {
    title: "Enterprise",
    description: "For teams needing deep engagement, retainer, or fractional CTO support.",
    features: ["1 hour free consultation", "Custom pricing", "Dedicated support"],
  },
];

const FAQ_ITEMS = [
  {
    q: "What's your availability like?",
    a: "I typically respond within 24 hours. For retainer and fractional CTO clients, I guarantee same-day responses during business hours (IST).",
  },
  {
    q: "Do you sign NDAs?",
    a: "Yes. I'm happy to sign an NDA before we discuss anything sensitive.",
  },
  {
    q: "What industries do you work with?",
    a: "Primarily fintech, Battery Operated Airline IFE systems, SaaS, and developer tools, but I'm open to interesting problems in any space.",
  },
  {
    q: "Can you work with my existing team?",
    a: "Absolutely. I integrate with your existing workflows, including Slack, GitHub, Linear, and Notion, and work alongside your engineers.",
  },
  {
    q: "What's the typical engagement length?",
    a: "Hourly calls are one-off. Retainers are month-to-month. Fractional CTO engagements typically run 3-6 months.",
  },
];

export default async function ConsultingPage() {
  const [me, testimonials, socials, nav, experience, contacts] = await Promise.all([
    getMe(),
    getTestimonials(),
    getSocials(),
    getNav(),
    getExperience(),
    getContacts(),
  ]);

  return (
    <>
      <Navigation me={me} nav={nav} socials={socials} />

      <main id="main-content">
        {/* Hero */}
        <section className="section-base pt-28 md:pt-32">
          <AnimateOnScroll>
            <p className="signal-label mb-4">
              Consulting
            </p>
            <h1 className="font-headline text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tighter text-on-surface mb-6 max-w-4xl">
              Ship faster with expert <span className="text-primary">engineering guidance</span>
            </h1>
            <p className="font-body text-base sm:text-lg text-content-muted leading-relaxed max-w-2xl mb-8">
              I help startups and teams make the architecture, code, and operating trade-offs that get expensive when they are deferred. The work is direct, practical, and sized for a team that needs leverage now.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <CTA btn={me.cal} className="btn-primary">
                <Icon icon="ion:calendar-outline" width={16} />
                Schedule a quick call
              </CTA>
              <span className="font-body text-xs text-content-muted">
                First hour free
              </span>
              <a href="#faq" className="btn-ghost">
                <Icon icon="ion:help-circle-outline" width={16} />
                See FAQ
              </a>
            </div>
          </AnimateOnScroll>

          <AnimateOnScroll delay={0.15}>
            <StatGrid stats={getProof(experience)} className="mt-12 sm:grid-cols-3" />
          </AnimateOnScroll>
        </section>

        {/* What I can help with */}
        <section id="services" className="section-base">
          <SectionHeader
            label="Services"
            title="What I can help with"
            description="These are the areas where I consistently deliver the highest impact."
          />
          <FeatureGrid items={CONSULTING_SERVICES} className="md:grid-cols-2" />
        </section>

        {/* Honest boundaries */}
        <section id="boundaries" className="section-base">
          <SectionHeader
            label="Clear boundaries"
            title="What I don't do"
            description="I believe in being upfront. Here's what I won't take on, so we both save time."
          />
          <FeatureGrid items={HONEST_BOUNDARIES} className="md:grid-cols-2" />
        </section>

        {/* Who this is for */}
        <section id="audience" className="section-base">
          <SectionHeader
            label="Who this is for"
            title="Is this you?"
            description="I work best with people who value quality, move fast, and need someone who's been there before."
          />
          <FeatureGrid items={TARGET_AUDIENCES} className="md:grid-cols-3" />
        </section>

        {/* Pricing */}
        <section id="pricing" className="section-base">
          <SectionHeader
            label="Pricing"
            title="Ways to work together"
            description="The price depends on the work. We can agree on it during the first call."
          />
          <StaggerContainer className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {PRICING.map((plan) => (
              <StaggerItem key={plan.title}>
                <div className={`surface-card flex h-full flex-col p-5 sm:p-6 ${plan.popular ? "ring-1 ring-primary/40" : ""}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-headline text-base font-semibold tracking-tight text-on-surface">{plan.title}</h3>
                    {plan.popular && <p className="font-label text-xs font-semibold text-primary">Most popular</p>}
                  </div>
                  <p className="mt-1 font-headline text-2xl font-bold tracking-tighter text-on-surface">Let&rsquo;s discuss</p>
                  <p className="mt-3 font-body text-sm leading-relaxed text-content-muted">{plan.description}</p>
                  <ul className="mb-6 mt-auto space-y-3 pt-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 font-body text-sm text-on-surface">
                        <Icon icon="ion:checkmark-circle-outline" width={16} className="shrink-0 text-content-subtle" aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <CTA btn={me.cal} className={`w-full justify-center ${plan.popular ? "btn-primary" : "btn-ghost bg-surface-container"}`}>
                    <Icon icon="ion:calendar-outline" width={16} />
                    Schedule a quick call
                  </CTA>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* About me */}
        <section id="about" className="section-base">
          <SectionHeader
            label="About me"
            title="Who's behind this?"
            description="A quick overview of my journey and what qualifies me to advise your team."
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <AnimateOnScroll className="lg:col-span-1">
              <div className="surface-card h-full p-5 text-center sm:p-6">
                <div className="relative w-24 h-24 rounded-full bg-surface-container mx-auto mb-4 overflow-hidden">
                  {me.avatarUrl ? (
                    <Image
                      src={me.avatarUrl}
                      alt={me.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-headline text-2xl font-bold text-primary">
                      {me.initials}
                    </div>
                  )}
                </div>
                <h3 className="font-headline font-bold text-xl tracking-tight text-on-surface mb-1">
                  {me.name}
                </h3>
                <p className="font-body text-sm text-content-muted mb-4">
                  {experience[0]?.title} at {experience[0]?.company}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {socials.map((social) => (
                    <UTMLink
                      key={social.name}
                      href={social.href}
                      aria-label={social.name}
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-surface-container text-content-muted transition-colors duration-200 hover:bg-surface-container-high hover:text-primary"
                    >
                      <Icon icon={social.icon} width={16} />
                    </UTMLink>
                  ))}
                </div>
              </div>
            </AnimateOnScroll>

            <AnimateOnScroll className="lg:col-span-2" delay={0.1}>
              <div className="surface-card h-full p-5 sm:p-6">
                <h3 className="font-headline font-semibold text-sm tracking-tight text-on-surface mb-4">
                  Past experience
                </h3>
                <div className="space-y-4">
                  {experience.filter((e) => !e.skip).slice(0, 4).map((exp) => (
                    <div key={exp.company + exp.title + exp.start} className="flex items-center gap-3">
                      <CompanyLogo company={exp.company} src={exp.logo} />
                      <div>
                        <p className="font-headline font-semibold text-sm tracking-tight text-on-surface">
                          {exp.title}
                        </p>
                        <p className="font-body text-xs text-content-muted">
                          {exp.company} · {exp.start} - {exp.end || "Present"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </AnimateOnScroll>
          </div>
        </section>

        {/* Testimonials - Social Proof */}
        <Testimonials testimonials={testimonials} />

        {/* FAQ */}
        <section id="faq" className="section-base">
          <SectionHeader
            title="Frequently asked questions"
            description="Quick answers to common questions. If you don't see yours here, just ask."
          />
          <div className="surface-card divide-y divide-divider/60 overflow-hidden">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.q}
                className="group"
              >
                <summary className="flex items-center justify-between px-5 py-4 sm:px-6 cursor-pointer list-none hover:bg-surface-container transition-colors duration-200 focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
                  <span className="font-headline font-semibold text-sm tracking-tight text-on-surface pr-4">
                    {item.q}
                  </span>
                  <Icon
                    icon="ion:chevron-down"
                    width={16}
                    className="text-content-muted flex-shrink-0 transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <div className="px-5 pb-5 sm:px-6">
                  <p className="max-w-3xl font-body text-sm text-content-muted leading-relaxed">
                    {item.a}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>

        <Contact contacts={contacts} me={me} socials={socials} />
      </main>

      <Footer socials={socials} nav={nav} me={me} />
    </>
  );
}
