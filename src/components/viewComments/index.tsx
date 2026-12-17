import { Suspense } from "react";
import { db } from "@/lib/db";
import { comments } from "@/db/comment";
import { desc, eq } from "drizzle-orm";
import { ViewCommentsProp } from "./viewComment.client";
import { Spinner } from "../common/spinner";

export default async function ViewComments({_postId}: {_postId : number}) {
  "use cache";
  const PAGE_SIZE = 10;
  const postId = _postId;
  const rows = await db
    .select()
    .from(comments)
    .where(eq(comments.postId, postId))
    .orderBy(desc(comments.id))
    .limit(PAGE_SIZE + 1);

  const initialHasMore = rows.length > PAGE_SIZE;
  const initialComments = rows.slice(0, PAGE_SIZE);

  const initialCursorId =
    initialComments.at(-1)?.id ?? null;
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-sm text-zinc-400">
          <Spinner />
        </div>
      }
    >
      <ViewCommentsProp
        postId={postId}
        initialComments={initialComments}
        initialHasMore={initialHasMore}
        initialCursorId={initialCursorId}
      />
    </Suspense>
  )
}

