"use client";

import { useState } from "react";
import {
  getPostsPageAction,
  type PostCursor,
  type PostItem,
} from "./viewPost.action";
import { Voting } from "../voting";
import { Spinner } from "../common/spinner";

interface FeedClientProps {
  initialPosts: PostItem[];
  initialHasMore: boolean;
  initialCursor: PostCursor | null;
}

export function FeedClient({
  initialPosts,
  initialHasMore,
  initialCursor,
}: FeedClientProps) {
  const [postList, setPostList] = useState<PostItem[]>(initialPosts);
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
  const [cursor, setCursor] = useState<PostCursor | null>(initialCursor);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleLoadMore() {
    if (!hasMore || isLoadingMore || !cursor) return;

    setIsLoadingMore(true);
    setErrorMsg(null);

    try {
      const page = await getPostsPageAction({ cursor, limit: 10 });

      setPostList((prev) => [...prev, ...page.items]);
      setHasMore(page.hasMore);
      setCursor(page.nextCursor);
    } catch {
      setErrorMsg("Failed to load more posts.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  if (postList.length === 0) {
    return (
      <div className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-400">
        No posts found.
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      {postList.map((post) => (
        <article
          key={post.id}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-lg"
        >
          <header className="mb-4 flex items-center justify-between gap-3 border-b border-zinc-800 pb-3">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-zinc-100">
                {post.creatorId}
              </span>
              <time
                dateTime={new Date(post.createdAt).toISOString()}
                className="text-xs text-zinc-400"
              >
                {new Date(post.createdAt).toLocaleString()}
              </time>
            </div>
            <span className="rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-2.5 py-0.5 text-xs font-medium capitalize text-fuchsia-300">
              {post.privacy}
            </span>
          </header>

          {post.content && (
            <p className="mb-4 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
              {post.content}
            </p>
          )}

          {post.imageUrl && (
            <div className="mb-4 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
              <img
                src={post.imageUrl}
                alt={`Post ${post.id} by ${post.creatorId}`}
                className="max-h-96 w-full object-cover"
              />
            </div>
          )}

          <footer className="flex items-center gap-4 border-t border-zinc-800 pt-3 text-xs font-medium text-zinc-400">
            <Voting itemId={post.id} type="post" />
          </footer>
        </article>
      ))}

      {errorMsg && (
        <p className="text-center text-xs font-medium text-rose-400">
          {errorMsg}
        </p>
      )}

      {hasMore && (
        <button
          type="button"
          onClick={handleLoadMore}
          disabled={isLoadingMore}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:border-fuchsia-500 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoadingMore ? <Spinner /> : "Load more posts"}
        </button>
      )}
    </div>
  );
}