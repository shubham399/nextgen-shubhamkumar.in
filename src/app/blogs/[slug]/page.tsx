import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createHash } from "crypto";
import type { Metadata } from "next";
import { wisp, getCachedPost, GetCtasResult } from "@/lib/wisp";
import { getMe, getSocials, getNav } from "@/lib/api";
import { normalizeBlogContent } from "@/lib/blog-content";
import { generateTableOfContents } from "@wisp-cms/table-of-content";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@iconify/react";

import Navigation from "@/components/sections/Navigation";
import Footer from "@/components/sections/Footer";
import AnimateOnScroll, { StaggerContainer, StaggerItem } from "@/components/ui/AnimateOnScroll";
import CommentSection from "@/components/sections/CommentSection";
import BlogCtaSection from "@/components/sections/BlogCtaSection";
import BlogToc from "@/components/sections/BlogToc";
import BlogViewCounter from "@/components/sections/BlogViewCounter";
import LocalDateTime from "@/components/ui/LocalDateTime";
import TrackOnMount from "@/components/ui/TrackOnMount";
import TrackReadEnd from "@/components/ui/TrackReadEnd";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const result = await getCachedPost(slug);
    const post = result.post;
    if (!post) return { title: "Blog — Shubham Kumar" };
    return {
      title: `${post.title} — Shubham Kumar`,
      description: post.description || undefined,
      openGraph: {
        title: post.title,
        description: post.description || undefined,
        url: `https://www.shubhkumar.in/blogs/${slug}`,
        siteName: "Shubham Kumar",
        images: post.image ? [{ url: post.image, width: 1200, height: 630, alt: post.title }] : undefined,
        locale: "en_US",
        type: "article",
        publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
        modifiedTime: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
        authors: ["Shubham Kumar"],
        tags: post.tags.map((t) => t.name),
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.description || undefined,
        images: post.image ? [post.image] : undefined,
        creator: "@shubhamkumar",
      },
      alternates: {
        canonical: `https://www.shubhkumar.in/blogs/${slug}`,
      },
    };
  } catch {
    return { title: "Blog — Shubham Kumar" };
  }
}

const PW_COOKIE = "blog_pw";

// Each gated post has its own password: md5("<title>:<BLOG_PASSWORD_SECRET>") in hex.
// Renaming a post changes its password.
function postPassword(title: string) {
  const secret = process.env.BLOG_PASSWORD_SECRET;
  return secret ? createHash("md5").update(`${title}:${secret}`).digest("hex") : null;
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
  // Cookie scoped to this post, so unlocking one post does not overwrite another.
  (await cookies()).set(PW_COOKIE, expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path,
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(`${path}?pw=ok`);
}

export default async function BlogPost({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pw?: string; password?: string }>;
}) {
  const { slug } = await params;
  let result;
  try {
    result = await getCachedPost(slug);
  } catch {
    notFound();
  }
  const [me, socials, nav, related, commentsResult, ctasResult] = await Promise.all([
    getMe(), getSocials(), getNav(),
    wisp.getRelatedPosts({ slug, limit: 3 }).catch(() => ({ posts: [] })),
    wisp.getComments({ slug, page: 1, limit: "all" }).catch(() => ({ comments: [], pagination: { page: 1, limit: "all" as const, totalPages: 0, totalComments: 0, nextPage: null, prevPage: null }, config: { enabled: false, allowUrls: false, allowNested: false, reviewType: "AUTO_APPROVE" as const, signUpMessage: null } })),
    wisp.getCtas({ slug, limit: 1 }).catch(() => ({ ctas: [] })),
  ]);
  function getReadTime(html: string) {
    const text = html.replace(/<[^>]*>/g, ' ');
    const words = text.trim().split(/\s+/).length;

    return Math.max(1, Math.round(words / 200));
  }
  const post = result.post;
  const relatedPosts = related.posts;
  if (!post) notFound();

  const { series, public: publicAt } = post.metadata ?? {};
  const seriesName = typeof series === "string" && series.trim() ? series.trim() : null;
  const publicTime = typeof publicAt === "string" ? Date.parse(publicAt) : NaN;
  // Posts with a future `public` date stay behind a shared password until then.
  const gated = publicTime > Date.now();
  const { pw: pwParam, password: pwQuery } = await searchParams;
  if (gated) {
    const expected = postPassword(post.title);
    // ?password=<hash> unlocks too, so a share link works without the form.
    const unlocked =
      !!expected && (pwQuery === expected || (await cookies()).get(PW_COOKIE)?.value === expected);
    if (!unlocked) {
      const wrong = pwParam === "wrong";
      return (
        <>
          <Navigation me={me} nav={nav} socials={socials} />
          <main id="main-content" tabIndex={-1}>
            <section className="section-base pt-36">
              <div className="surface-card mx-auto max-w-md rounded-2xl p-8">
                <span className="signal-label">Early access</span>
                <h1 className="font-headline text-2xl font-bold tracking-tighter text-on-surface mt-3 mb-2">
                  {post.title}
                </h1>
                <p className="font-body text-sm text-content-muted mb-6">
                  This post goes public on{" "}
                  <LocalDateTime time={publicTime} />.
                  Enter the password to read it now.{" "}
                  <Link href="/newsletter" className="text-primary hover:underline">
                    Subscribe to the newsletter
                  </Link>{" "}
                  to get the password for each new post.
                </p>
                <form action={unlockPost} className="flex flex-col gap-3">
                  <input type="hidden" name="slug" value={slug} />
                  <label htmlFor="blog-password" className="sr-only">Password</label>
                  <input
                    id="blog-password"
                    name="password"
                    type="password"
                    required
                    autoFocus
                    placeholder="Password"
                    aria-invalid={wrong || undefined}
                    aria-describedby={wrong ? "blog-password-error" : undefined}
                    className="form-control"
                  />
                  {wrong && (
                    <p id="blog-password-error" role="alert" className="font-body text-sm text-error">
                      Wrong password. Try again.
                    </p>
                  )}
                  <button type="submit" className="btn-primary">Unlock</button>
                </form>
              </div>
            </section>
          </main>
          <Footer socials={socials} nav={nav} me={me} />
        </>
      );
    }
  }

  const { title, publishedAt, createdAt, content, tags } = post;
  const cleanedContent = normalizeBlogContent(content, title);
  const { modifiedHtml, tableOfContents } = generateTableOfContents(cleanedContent);
  const postMeta = {
    title,
    tags: tags.map((t) => t.name),
    read_time_min: getReadTime(content),
    series: seriesName,
    early_access: gated,
    published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: post.description || undefined,
    image: post.image || undefined,
    url: `https://www.shubhkumar.in/blogs/${slug}`,
    datePublished: publishedAt ? new Date(publishedAt).toISOString() : undefined,
    dateModified: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
    author: {
      "@type": "Person",
      name: me.name,
      url: "https://www.shubhkumar.in",
    },
    publisher: {
      "@type": "Person",
      name: me.name,
      url: "https://www.shubhkumar.in",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.shubhkumar.in/blogs/${slug}`,
    },
    keywords: tags.map((t) => t.name),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {gated && pwParam === "ok" && <TrackOnMount event="Blog Post Unlocked" props={{ slug, title }} />}
      <Navigation me={me} nav={nav} socials={socials} />
      <main id="main-content" tabIndex={-1}>
        <article className="section-base pt-36">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 font-body text-sm text-content-muted hover:text-primary transition-colors mb-8"
          >
            <Icon icon="ion:arrow-back" width={14} aria-hidden="true" />
            Back to thoughts and insights
          </Link>

          <header className="mb-10">
            {seriesName && (
              <span className="signal-label block mb-3">Series · {seriesName}</span>
            )}
            <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tighter text-on-surface leading-[1.1] mb-4 text-balance break-words">
              {title.replace(/—/g, '-')}
            </h1>
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="font-label text-xs text-content-muted">
                About {getReadTime(content)} min read
              </span>
              <BlogViewCounter slug={slug} meta={postMeta} />
            </div>
          </header>

          <div className="h-px bg-divider mb-10" />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
            <div
              className="blog-content w-full max-w-[72ch] lg:col-span-3"
              dangerouslySetInnerHTML={{ __html: modifiedHtml }}
            />
            <aside className="hidden lg:block">
              <BlogToc items={tableOfContents} />
            </aside>
          </div>
          <TrackReadEnd event="Blog Post Read" props={{ slug, ...postMeta }} />
        </article>

        <BlogCtaSection cta={ctasResult.ctas[0] || null} />

        <section className="section-base">
          <div className="flex justify-between items-start gap-4 mb-12">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span key={tag.id} className="badge px-2 py-0.5">
                  #{tag.name}
                </span>
              ))}
            </div>
            <span className="font-label text-xs text-content-muted shrink-0">
              {Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(
                new Date(publishedAt || createdAt)
              )}
            </span>
          </div>
        </section>

        <section className="section-base">
          <AnimateOnScroll>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold tracking-tighter text-on-surface mb-8">
              Related thoughts
            </h2>
          </AnimateOnScroll>
          {relatedPosts.length === 0 ? (
            <AnimateOnScroll>
              <div className="text-center py-20">
                <Icon icon="ion:document-text-outline" width={48} className="mx-auto text-content-subtle mb-4" />
                <p className="font-body text-content-muted">No related posts found.</p>
              </div>
            </AnimateOnScroll>
          ) : (
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedPosts.map((post) => (
                <StaggerItem key={post.id}>
                  <Link
                    href={`/blogs/${post.slug}`}
                    className="group flex flex-col bg-surface-container-low rounded-2xl overflow-hidden transition-colors duration-200 h-full hover:bg-surface-container"
                  >
                    <div className="relative w-full aspect-video overflow-hidden bg-surface-container">
                      {post.image ? (
                        <Image
                          alt={post.title}
                          src={post.image}
                        fill
                        className="object-contain transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Icon icon="ion:document-text-outline" width={40} className="text-primary/40" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 p-5 flex flex-col gap-3">
                      <span className="font-label text-xs text-content-muted">
                        {Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
                          new Date(post.publishedAt || post.createdAt)
                        )}
                      </span>
                      <h3 className="font-headline text-base font-bold leading-snug tracking-tight text-on-surface transition-colors group-hover:text-primary group-focus-visible:text-primary">
                        {post.title}
                      </h3>
                      {post.description && (
                        <p className="font-body text-sm text-content-muted leading-relaxed line-clamp-2">
                          {post.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1 text-primary text-xs font-headline font-semibold mt-auto pt-1">
                        Read more
                        <Icon icon="ion:arrow-forward" width={12} />
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </section>

        <CommentSection slug={slug} initialData={commentsResult} />
      </main>
      <Footer socials={socials} nav={nav} me={me} />
    </>
  );
}
