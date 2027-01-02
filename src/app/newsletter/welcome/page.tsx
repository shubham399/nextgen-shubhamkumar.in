import type { Metadata } from "next";
import Link from "next/link";
import { getMe, getSocials, getNav } from "@/lib/api";
import Navigation from "@/components/sections/Navigation";
import Footer from "@/components/sections/Footer";

export const metadata: Metadata = {
  title: "You're in — Shubham Kumar",
  robots: { index: false },
};

const NEXT_STEPS = [
  ["Today", "A welcome note is on its way. If you can't find it, check your spam folder."],
  ["Wed & Sun", "New posts go out twice a week."],
  ["Early access", "Each issue has the password to read the next post before it goes public."],
];

export default async function WelcomePage() {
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
          <p className="signal-label mb-4">Newsletter</p>
          <h1 className="mb-6 max-w-3xl font-headline text-4xl font-bold tracking-tighter text-on-surface sm:text-5xl lg:text-6xl">
            You&apos;re in.
          </h1>
          <p className="mb-8 max-w-2xl font-body text-base leading-relaxed text-on-surface-variant sm:text-lg">
            Thanks for subscribing. You don&apos;t need to do anything else.
          </p>
          <Link href="/blogs" className="btn-primary">
            Read the latest posts
          </Link>

          <div className="mt-12 max-w-3xl">
            <h2 className="mb-4 font-headline text-lg font-bold tracking-tight text-on-surface">What happens next</h2>
            <div className="surface-card divide-y divide-divider/60 overflow-hidden">
              {NEXT_STEPS.map(([label, description]) => (
                <div key={label} className="editorial-row">
                  <span className="w-24 flex-shrink-0 font-headline text-sm font-semibold text-on-surface">
                    {label}
                  </span>
                  <span className="font-body text-sm text-on-surface-variant">{description}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer socials={socials} nav={nav} me={me} />
    </>
  );
}
