import { NextResponse } from "next/server";
import RSS from "rss";
import { wisp } from "@/lib/wisp";
import { getMe } from "@/lib/api";

export const revalidate = 86400;

export async function GET() {
  const [me, result] = await Promise.all([
    getMe(),
    wisp.getPosts({ limit: 10 }),
  ]);

  const baseUrl = "https://www.shubhkumar.in";

  const feed = new RSS({
    title: `${me.name} - Blog`,
    description: "Tales from the trenches of backend engineering, system design, and building at scale.",
    site_url: baseUrl,
    feed_url: `${baseUrl}/rss`,
    language: "en",
    pubDate: new Date(),
  });

  result.posts.forEach((post) => {
    const img = post.image ? `<p><img src="${post.image}" alt="${post.title}" /></p>` : "";
    const readMore = `<hr /><p><a href="${baseUrl}/blogs/${post.slug}">Read full article on shubhkumar.in</a></p>`;
    const desc = post.description ? `${img}${post.description}${readMore}` : img ? `${img}${readMore}` : "";
    feed.item({
      title: post.title,
      description: desc,
      url: `${baseUrl}/blogs/${post.slug}`,
      date: post.publishedAt || post.updatedAt,
      categories: post.tags.map((t) => t.name),
    });
  });

  return new NextResponse(feed.xml({ indent: true }), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
