import type { Metadata } from "next";
import { getMe, getSocials, getNav } from "@/lib/api";
import Navigation from "@/components/sections/Navigation";
import Footer from "@/components/sections/Footer";
import ConfirmSubscription from "./ConfirmSubscription";

export const metadata: Metadata = {
  title: "Confirm your subscription — Shubham Kumar",
  robots: { index: false },
};

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ token }, me, socials, nav] = await Promise.all([
    searchParams,
    getMe(),
    getSocials(),
    getNav(),
  ]);

  return (
    <>
      <Navigation me={me} nav={nav} socials={socials} />
      <main id="main-content">
        <section className="section-base pb-24 pt-24 md:pt-32">
          <p className="signal-label mb-4">Newsletter</p>
          <ConfirmSubscription token={token ?? ""} />
        </section>
      </main>
      <Footer socials={socials} nav={nav} me={me} />
    </>
  );
}
