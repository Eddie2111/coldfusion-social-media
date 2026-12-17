import { posts } from "@/db/post";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";


interface ViewPostProps {
  postId: number;
}

import { Suspense } from "react";
import { Voting } from "../voting";
import { Spinner } from "../common/spinner";
function ExampleViewPost() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-sm text-zinc-400">
          <Spinner />
        </div>
      }
    >
      <ViewPost postId={1} />
    </Suspense>
  );
}


export default async function ViewPost({ postId }: ViewPostProps) {
  "use cache";
  const [post] = await db.select().from(posts).where(eq(posts.id, postId));

  if (!post) {
    return (
      <div className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-400">
        Post not found.
      </div>
    );
  }

  return (
    <article className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-lg">
      <header className="mb-4 flex items-center justify-between gap-3 border-b border-zinc-800 pb-3">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-zinc-100">
            {post.creatorId}
          </span>
          <time
            dateTime={post.createdAt.toISOString()}
            className="text-xs text-zinc-400"
          >
            {post.createdAt.toLocaleString()}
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
        <Voting itemId={post.id} type="post"/>
      </footer>
    </article>
  );
}