"use client";

import { useState, useTransition } from "react";
import {
  CommentItem,
  getCommentsPageAction,
} from "./viewcomment.action";
import { Spinner } from "../common/spinner";
import { Voting } from "../voting";

interface ViewCommentsProps {
  postId: number;
  initialComments: CommentItem[];
  initialHasMore: boolean;
  initialCursorId: number | null;
}

export function ViewCommentsProp({
  postId,
  initialComments,
  initialHasMore,
  initialCursorId,
}: ViewCommentsProps) {
  const [comments, setComments] = useState(initialComments);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [cursorId, setCursorId] = useState(initialCursorId);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isPending, startTransition] = useTransition();

  function handleViewMore() {
    if (!hasMore || isPending || cursorId === null) return;

    setErrorMsg(null);

    startTransition(async () => {
      try {
        const page = await getCommentsPageAction({
          postId,
          cursorId,
        });

        setComments((prev) => {
          const existingIds = new Set(prev.map(({ id }) => id));

          return [
            ...prev,
            ...page.items.filter(({ id }) => !existingIds.has(id)),
          ];
        });

        setHasMore(page.hasMore);
        setCursorId(page.nextCursorId);
      } catch (error) {
        console.error("Failed to load comments:", error);
        setErrorMsg("Could not load more comments.");
      }
    });
  }

  return (
    <section className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-5 text-zinc-100 shadow-lg">
      <h3 className="mb-4 border-b border-zinc-800 pb-3 text-base font-semibold tracking-tight">
        Comments ({comments.length})
      </h3>

      {comments.length === 0 ? (
        <p className="py-4 text-sm text-zinc-400">
          No comments yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-lg border border-zinc-800/90 bg-zinc-900/70 p-3.5"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-200">
                  {comment.creatorId}
                </span>

                <time dateTime={comment.createdAt.toISOString()}>
                  {comment.createdAt.toLocaleString()}
                </time>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                {comment.content}
              </p>

              <Voting itemId={comment.id} type="comment" />

              <div className="mt-2.5 flex items-center gap-4 text-xs text-zinc-400">
                <span>Upvotes: {comment.upvotes}</span>
                <span>Downvotes: {comment.downvotes}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {errorMsg && (
        <p className="mt-3 text-xs font-medium text-rose-400">
          {errorMsg}
        </p>
      )}

      {hasMore && (
        <button
          type="button"
          onClick={handleViewMore}
          disabled={isPending}
          className="mt-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:border-fuchsia-500 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? <Spinner /> : "View more comments"}
        </button>
      )}
    </section>
  );
}