import type { Metadata } from "next";
import { getMe, getSocials, getNav } from "@/lib/api";
import Navigation from "@/components/sections/Navigation";
import Footer from "@/components/sections/Footer";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import NewsletterSubscribe from "./NewsletterSubscribe";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Newsletter — Shubham Kumar",
    description:
      "New posts every Wednesday and Sunday on backend architecture, production incidents, and the decisions behind reliable software.",
  };
}

const DELIVERY_NOTES = [
  ["Wed & Sun", "A new post twice a week, written for people who keep systems running."],
  ["Five minutes", "Enough context to understand the trade-off, not just the outcome."],
  ["Early access", "Each issue has the password to read the next post before it goes public."],
  ["No noise", "No filler, growth hacks, or advice copied from a conference slide."],
];

export default async function NewsletterPage() {
  const [me, socials, nav] = await Promise.all([
    getMe(),
    getSocials(),
    getNav(),
  ]);

  return (
    <>
      <Navigation me={me} nav={nav} socials={socials} />

      <main id="main-content">
        <section className="section-base pt-28 md:pt-32">
          <AnimateOnScroll>
            <p className="signal-label mb-4">Newsletter</p>
            <h1 className="mb-6 max-w-3xl font-headline text-4xl font-bold tracking-tighter text-on-surface sm:text-5xl lg:text-6xl">
              Notes on systems that stay up.
            </h1>
            <p className="mb-8 max-w-2xl font-body text-base leading-relaxed text-on-surface-variant sm:text-lg">
              Join {me.name.split(" ")[0]} for new posts every Wednesday and Sunday on backend architecture, production incidents, and the decisions behind reliable software. Subscribers get the password to read each new post early.
            </p>
            <NewsletterSubscribe />
          </AnimateOnScroll>

          <AnimateOnScroll delay={0.15} className="mt-12 max-w-3xl">
            <h2 className="mb-4 font-headline text-lg font-bold tracking-tight text-on-surface">Inside each issue</h2>
            <div className="surface-card divide-y divide-divider/60 overflow-hidden">
              {DELIVERY_NOTES.map(([label, description]) => (
                <div key={label} className="editorial-row">
                  <span className="w-24 flex-shrink-0 font-headline text-sm font-semibold text-on-surface">
                    {label}
                  </span>
                  <span className="font-body text-sm text-on-surface-variant">{description}</span>
                </div>
              ))}
            </div>
          </AnimateOnScroll>
        </section>

        <section className="section-base">
          <AnimateOnScroll>
            <div className="surface-card max-w-3xl p-5 sm:p-8">
              <p className="signal-label mb-4">New posts every Wednesday and Sunday</p>
              <h2 className="mb-4 font-headline text-3xl font-bold tracking-tighter text-on-surface sm:text-4xl">
                Keep the useful parts close.
              </h2>
              <p className="mb-8 max-w-xl font-body text-base leading-relaxed text-on-surface-variant">
                A focused note on the systems, incidents, and decisions that deserve a second look. Plus the password to read the next post before anyone else.
              </p>
              <NewsletterSubscribe />
            </div>
          </AnimateOnScroll>
        </section>
      </main>

      <Footer socials={socials} nav={nav} me={me} />
    </>
  );
}
