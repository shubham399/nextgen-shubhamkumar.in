"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { StaggerContainer, StaggerItem } from "../ui/AnimateOnScroll";
import type { GetPostsResult, GetTagsResult } from "@/lib/wisp";
import { track } from "@/lib/mixpanel";
import { useBrowserValue } from "@/lib/useBrowserValue";

const PAGE_SIZE = 6;

interface BlogListClientProps {
  posts: GetPostsResult["posts"];
  allTags: GetTagsResult["tags"];
  initialLoadFailed: boolean;
}

export default function BlogListClient({ posts: allPosts, allTags, initialLoadFailed }: BlogListClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [filtersReady, setFiltersReady] = useState(false);
  const [loaded, setLoaded] = useState({ filter: "", count: PAGE_SIZE });
  const inBrowser = useBrowserValue(() => true, false);
  const error = initialLoadFailed ? "Posts could not be loaded." : "";
  const trackTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const restoreFilters = () => {
    const params = new URLSearchParams(window.location.search);
    setSearchQuery(params.get("query") ?? "");
    const tag = params.get("tag");
    setSelectedTags(tag ? [tag] : []);
  };

  if (inBrowser && !filtersReady) {
    setFiltersReady(true);
    restoreFilters();
  }

  useEffect(() => {
    window.addEventListener("popstate", restoreFilters);
    return () => window.removeEventListener("popstate", restoreFilters);
  }, []);

  const updateUrl = (query: string, tags: string[]) => {
    const url = new URL(window.location.href);
    if (query.trim()) url.searchParams.set("query", query.trim());
    else url.searchParams.delete("query");
    if (tags[0]) url.searchParams.set("tag", tags[0]);
    else url.searchParams.delete("tag");
    window.history.replaceState(window.history.state, "", url);
  };

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allPosts.filter((post) => {
      if (selectedTags[0] && !post.tags.some((t) => t.name === selectedTags[0])) return false;
      if (!query) return true;
      return [post.title, post.description ?? "", ...post.tags.map((t) => t.name)].some((text) =>
        text.toLowerCase().includes(query)
      );
    });
  }, [allPosts, searchQuery, selectedTags]);

  useEffect(() => {
    if (!filtersReady || (!searchQuery.trim() && selectedTags.length === 0)) return;
    trackTimerRef.current = setTimeout(() => {
      track("Blog List Filtered", {
        query: searchQuery.trim() || null,
        tag: selectedTags[0] ?? null,
        results: filtered.length,
      });
    }, 300);
    return () => clearTimeout(trackTimerRef.current);
  }, [searchQuery, selectedTags, filtersReady, filtered.length]);

  // "Load more" counts only for the filter it was clicked on, so a new filter starts at one page.
  const filter = `${selectedTags[0] ?? ""}|${searchQuery}`;
  const visible = loaded.filter === filter ? loaded.count : PAGE_SIZE;
  const posts = filtered.slice(0, visible);
  const hasMore = filtered.length > visible;

  const toggleTag = (tag: string) => {
    const next = selectedTags.includes(tag) ? [] : [tag];
    setSelectedTags(next);
    updateUrl(searchQuery, next);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTags([]);
    updateUrl("", []);
  };

  const hasActiveFilters = searchQuery || selectedTags.length > 0;

  return (
    <>
      <div className="space-y-3 mb-6">
        <div className="relative">
          <Icon
            icon="ion:search"
            width={16}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-content-subtle"
          />
          <label htmlFor="blog-search" className="sr-only">
            Search posts
          </label>
          <input
            id="blog-search"
            name="query"
            type="search"
            autoComplete="off"
            placeholder="Search posts…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              updateUrl(e.target.value, selectedTags);
            }}
            className="form-control min-h-11 rounded-xl pl-10 pr-4 py-2.5 text-base sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => { setSearchQuery(""); updateUrl("", selectedTags); }}
              className="absolute right-2 top-1/2 inline-flex min-h-9 min-w-9 -translate-y-1/2 items-center justify-center rounded-lg text-content-muted transition-colors hover:bg-surface-container hover:text-on-surface"
              aria-label="Clear post search"
            >
              <Icon icon="ion:close" width={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {allTags.length > 0 && (
          <details className="group rounded-xl bg-surface-container px-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-label text-sm font-medium text-on-surface-variant transition-colors hover:text-on-surface [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 break-words">{selectedTags[0] ? `Topic: #${selectedTags[0]}` : "Filter by topic"}</span>
              <Icon icon="ion:chevron-down" width={16} aria-hidden="true" className="shrink-0 transition-transform duration-150 group-open:rotate-180" />
            </summary>
            <div className="flex flex-wrap gap-2 pb-2 pt-3">
              {allTags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={selectedTags.includes(tag.name)}
                  onClick={() => toggleTag(tag.name)}
                  className={`min-h-11 rounded-lg px-3 py-2 font-label text-xs transition-colors ${
                    selectedTags.includes(tag.name)
                      ? "bg-primary/10 text-primary"
                      : "bg-surface-container-high text-content-muted hover:bg-surface-container-highest hover:text-on-surface"
                  }`}
                >
                  #{tag.name}
                </button>
              ))}
            </div>
          </details>
        )}
      </div>

      {error && filtered.length === 0 ? (
        <div className="py-20 text-center" role="alert">
          <p className="font-body text-sm text-error">{error}</p>
        </div>
) : posts.length === 0 ? (
        <div className="text-center py-20">
          <Icon icon="ion:document-text-outline" width={48} className="mx-auto text-content-subtle mb-4" aria-hidden="true" />
          <p className="font-body text-content-muted">
            {hasActiveFilters ? "No posts match your filters." : "No posts yet. Check back soon."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 min-h-11 rounded-lg px-3 font-label text-sm text-primary transition-colors hover:bg-primary/10"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <StaggerContainer className="flex flex-col gap-4">
            {posts.map((post) => (
              <StaggerItem key={post.id}>
                <Link
                  href={`/blogs/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl bg-surface-container-low transition-colors duration-300 hover:bg-surface-container sm:flex-row"
                >
                  <div className="relative w-full sm:w-56 lg:w-72 aspect-video sm:min-h-full overflow-hidden bg-surface-container flex-shrink-0">
                    {post.image ? (
                      <Image
                        alt={post.title}
                        src={post.image}
                        fill
                        className="object-contain transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 224px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-surface-container-high">
                        <Icon icon="ion:document-text-outline" width={40} className="text-primary/40" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 p-5 flex flex-col gap-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-label text-xs text-content-muted">
                        {Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Kolkata" }).format(
                          new Date(post.publishedAt || post.updatedAt)
                        )}
                      </span>
                      {post.tags.length > 0 && (
                        <>
                          {post.tags.map((tag) => (
                            <span key={tag.id} className="break-words font-label text-xs text-content-subtle">
                              #{tag.name}
                            </span>
                          ))}
                        </>
                      )}
                    </div>
                    <h2 className="break-words font-headline text-lg font-bold leading-snug tracking-tight text-on-surface transition-colors group-hover:text-primary group-focus-visible:text-primary">
                      {post.title}
                    </h2>
                    {post.description && (
                      <p className="font-body text-sm text-content-muted leading-relaxed line-clamp-3">
                        {post.description}
                      </p>
                    )}
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {hasMore && (
            <div className="flex justify-center py-8">
              <button type="button" onClick={() => setLoaded({ filter, count: visible + PAGE_SIZE })} className="btn-ghost">
                Load more posts
              </button>
            </div>
          )}

          {!hasMore && posts.length > 0 && (
            <p className="text-center font-body text-sm text-content-muted py-8">
              You&apos;ve reached the end
            </p>
          )}
        </>
      )}
    </>
  );
}
