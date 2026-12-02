import { cache } from "react";
import {
  buildWispClient,
  GetPostsResult,
  GetPostResult,
  GetCommentsResult,
  GetTagsResult,
  GetCtasResult,
} from "@wisp-cms/client";

import { cached, MAX_TTL } from "@/lib/redis";

const client = buildWispClient({
  blogId: process.env.WISP_ID!,
});

// Post reads are cached in Redis for 24 hours. Comments stay live so new ones show at once.
// /api/revalidate clears the cache after publishing.
const TTL = MAX_TTL;

export const wisp = {
  ...client,
  getPosts: (opts: Parameters<typeof client.getPosts>[0] = {}) =>
    cached(`wisp:posts:${JSON.stringify(opts)}`, TTL, () =>
      client.getPosts(opts),
    ),
  getPost: (slug: string) =>
    cached(`wisp:post:${slug}`, TTL, () => client.getPost(slug)),
  getRelatedPosts: (opts: Parameters<typeof client.getRelatedPosts>[0]) =>
    cached(`wisp:related:${JSON.stringify(opts)}`, TTL, () =>
      client.getRelatedPosts(opts),
    ),
  getCtas: (opts: Parameters<typeof client.getCtas>[0]) =>
    cached(`wisp:ctas:${JSON.stringify(opts)}`, TTL, () =>
      client.getCtas(opts),
    ),
};

export const getCachedPost = cache((slug: string) => wisp.getPost(slug));

export type {
  GetPostsResult,
  GetPostResult,
  GetCommentsResult,
  GetTagsResult,
  GetCtasResult,
};
