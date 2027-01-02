import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getCachedPost } from "@/lib/wisp";

import Navigation from "@/components/sections/Navigation";
import Footer from "@/components/sections/Footer";
import LocalDateTime from "@/components/ui/LocalDateTime";
import UnlockForm from "./UnlockForm";
import { generatePostMetadata, isGated, loadPost, postPassword, PostView, setUnlockCookies } from "./post";

// Render on first visit, then cache.
export const revalidate = 86400;
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return generatePostMetadata(slug);
}

async function unlockPost(formData: FormData) {
  "use server";
  const slug = String(formData.get("slug") ?? "");
  const path = `/blogs/${encodeURIComponent(slug)}`;
  const post = await getCachedPost(slug).then((r) => r.post, () => null);
  const expected = post ? postPassword(post.title) : null;
  if (!expected || formData.get("password") !== expected) {
    redirect(`${path}?pw=wrong`);
  }
  await setUnlockCookies(path, expected);
  redirect(`${path}/read?pw=ok`);
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await loadPost(slug);
  const { gated, publicTime } = isGated(data.post);
  if (!gated) return <PostView data={data} slug={slug} gated={false} />;

  const { me, socials, nav, post } = data;
  return (
    <>
      <Navigation me={me} nav={nav} socials={socials} />
      <main id="main-content" tabIndex={-1}>
        <section className="section-base pt-28 md:pt-32">
          <div className="surface-card mx-auto max-w-md p-5 sm:p-8">
            <span className="signal-label">Early access</span>
            <h1 className="font-headline text-2xl font-bold tracking-tighter text-on-surface mt-3 mb-2">
              {post.title}
            </h1>
            <p className="font-body text-sm text-content-muted mb-6">
              This post goes public on{" "}
              <LocalDateTime time={publicTime} />.
              Enter the password to read it now.{" "}
              <Link href="/newsletter" className="text-primary underline underline-offset-4">
                Subscribe to the newsletter
              </Link>{" "}
              to get the password for each new post.
            </p>
            <UnlockForm slug={slug} publicTime={publicTime} action={unlockPost} />
          </div>
        </section>
      </main>
      <Footer socials={socials} nav={nav} me={me} />
    </>
  );
}
