import type { Metadata } from "next";
import { Icon } from "@iconify/react";
import { getMe, getSocials, getNav } from "@/lib/api";
import Navigation from "@/components/sections/Navigation";
import Footer from "@/components/sections/Footer";
import SectionHeader from "@/components/ui/SectionHeader";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";

const TITLE = "Sponsor a post | Shubham Kumar";
const DESCRIPTION =
  "Sponsored posts, hands-on reviews, and articles about developer tools, AI agents, backend systems, and payments, written by a working backend engineer.";
const URL = "https://www.shubhkumar.in/sponsor";
const MAILTO = `mailto:hello@shubhkumar.in?subject=${encodeURIComponent("Sponsorship")}&body=${encodeURIComponent(
  "Product and link:\n\nWhat you would like me to write:\n\nBudget:\n\nDeadline:\n",
)}`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Shubham Kumar", type: "website" },
};

const OFFERS = [
  {
    title: "Hands-on review",
    description:
      "I use one feature of your product and write down what I did, what worked, and what did not. Published on dev.to and this blog.",
  },
  {
    title: "Dedicated post",
    description: "A post about a problem your product solves, with your product in the example. Published on dev.to and this blog.",
  },
  {
    title: "Article for your blog",
    description: "A technical article written for your readers and published on your own site.",
  },
];

const TERMS = [
  { title: "Length and edits", description: "Each job is one post of about 1,000 words with one round of edits." },
  { title: "Paid posts are labelled", description: "Readers see that a post is sponsored, and paid links are marked as sponsored." },
  { title: "You check facts, I keep opinions", description: "You can correct anything that is wrong. A flaw I find stays in the post." },
  { title: "No link selling", description: "I do not add links to old posts, sell backlinks, or publish guest posts written by others." },
];

export default async function SponsorPage() {
  const [me, socials, nav] = await Promise.all([getMe(), getSocials(), getNav()]);

  return (
    <>
      <Navigation me={me} nav={nav} socials={socials} />
      <main id="main-content" tabIndex={-1}>
        <section className="section-base pt-32 pb-16 md:pb-20">
          <AnimateOnScroll>
            <p className="signal-label mb-4">Sponsor</p>
            <h1 className="mb-6 max-w-4xl font-headline text-4xl font-bold tracking-tighter text-on-surface sm:text-5xl lg:text-6xl">
              Put your developer tool in front of engineers
            </h1>
            <p className="mb-8 max-w-2xl font-body text-base leading-relaxed text-content-muted sm:text-lg">
              I write about AI agents, backend systems, and payments, from work I do myself. If you make a tool for
              developers, I can try it and write about it.
            </p>
            <a href={MAILTO} className="btn-primary">
              <Icon icon="ion:mail-outline" width={16} aria-hidden="true" />
              Email me about a post
            </a>
          </AnimateOnScroll>
        </section>

        <section id="offers" className="section-base">
          <SectionHeader label="Offers" title="What you can sponsor" />
          <dl className="divide-y divide-divider">
            {OFFERS.map((offer) => (
              <div key={offer.title} className="grid gap-2 py-6 md:grid-cols-3 md:gap-8">
                <dt className="font-headline text-lg font-bold tracking-tight text-on-surface">{offer.title}</dt>
                <dd className="font-body text-base leading-relaxed text-content-muted md:col-span-2">{offer.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="terms" className="section-base">
          <SectionHeader label="Terms" title="How it works" />
          <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {TERMS.map((term) => (
              <div key={term.title}>
                <dt className="mb-2 font-headline text-base font-semibold tracking-tight text-on-surface">{term.title}</dt>
                <dd className="font-body text-sm leading-relaxed text-content-muted">{term.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" className="section-base">
          <AnimateOnScroll>
            <div className="surface-card p-7 sm:p-10">
              <h2 className="mb-3 font-headline text-3xl font-bold tracking-tighter text-on-surface">Tell me about your product</h2>
              <p className="mb-6 max-w-2xl font-body text-base leading-relaxed text-content-muted">
                Send the product link, what you want written, your budget, and your deadline. Ask for view counts and I
                will send current numbers.
              </p>
              <a href={MAILTO} className="btn-primary">
                <Icon icon="ion:mail-outline" width={16} aria-hidden="true" />
                hello@shubhkumar.in
              </a>
              <p className="mt-6 font-body text-sm text-content-muted">
                Need engineering help instead?{" "}
                <a href="/consulting" className="text-primary underline underline-offset-4">
                  See consulting
                </a>
                .
              </p>
            </div>
          </AnimateOnScroll>
        </section>
      </main>
      <Footer socials={socials} nav={nav} me={me} />
    </>
  );
}
