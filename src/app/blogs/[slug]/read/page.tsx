import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { generatePostMetadata, isGated, loadPost, PostView, postPassword, PW_COOKIE } from "../post";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return generatePostMetadata(slug);
}

export default async function ReadPost({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pw?: string; password?: string }>;
}) {
  const { slug } = await params;
  const data = await loadPost(slug);
  const { gated } = isGated(data.post);
  const { pw, password } = await searchParams;
  if (gated) {
    const expected = postPassword(data.post.title);
    // ?password=<hash> unlocks too, so a share link works without the form.
    const unlocked =
      !!expected && (password === expected || (await cookies()).get(PW_COOKIE)?.value === expected);
    if (!unlocked) redirect(`/blogs/${encodeURIComponent(slug)}?pw=wrong`);
  }
  // Not gated: render anyway, so a stale static page cannot cause a redirect loop.
  return <PostView data={data} slug={slug} gated={gated} unlocked={gated && pw === "ok"} />;
}
