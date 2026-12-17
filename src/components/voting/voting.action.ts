"use server";

import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { posts } from "@/db/post";
import { comments } from "@/db/comment";

export interface IVotingProps {
  itemId: number;
  type: "post" | "comment";
}

export interface VoteCounts {
  upvotes: number;
  downvotes: number;
}

export type VoteActionResult =
  | { ok: true; counts: VoteCounts }
  | { ok: false; error: string };

export async function upvoteAction(
  voteDetails: IVotingProps
): Promise<VoteActionResult> {
  const { itemId, type } = voteDetails;

  if (!Number.isInteger(itemId) || itemId <= 0) {
    return { ok: false, error: "Invalid item ID" };
  }

  try {
    if (type === "post") {
      const [updated] = await db
        .update(posts)
        .set({ upvotes: sql`${posts.upvotes} + 1` })
        .where(eq(posts.id, itemId))
        .returning({ upvotes: posts.upvotes, downvotes: posts.downvotes });

      if (!updated) {
        return { ok: false, error: "Post not found" };
      }

      revalidatePath("/");
      return { ok: true, counts: updated };
    }

    const [updated] = await db
      .update(comments)
      .set({ upvotes: sql`${comments.upvotes} + 1` })
      .where(eq(comments.id, itemId))
      .returning({ upvotes: comments.upvotes, downvotes: comments.downvotes });

    if (!updated) {
      return { ok: false, error: "Comment not found" };
    }

    revalidatePath("/");
    return { ok: true, counts: updated };
  } catch {
    return { ok: false, error: "Failed to upvote" };
  }
}

export async function downvoteAction(
  voteDetails: IVotingProps
): Promise<VoteActionResult> {
  const { itemId, type } = voteDetails;

  if (!Number.isInteger(itemId) || itemId <= 0) {
    return { ok: false, error: "Invalid item ID" };
  }

  try {
    if (type === "post") {
      const [updated] = await db
        .update(posts)
        .set({ downvotes: sql`${posts.downvotes} + 1` })
        .where(eq(posts.id, itemId))
        .returning({ upvotes: posts.upvotes, downvotes: posts.downvotes });

      if (!updated) {
        return { ok: false, error: "Post not found" };
      }

      revalidatePath("/");
      return { ok: true, counts: updated };
    }

    const [updated] = await db
      .update(comments)
      .set({ downvotes: sql`${comments.downvotes} + 1` })
      .where(eq(comments.id, itemId))
      .returning({ upvotes: comments.upvotes, downvotes: comments.downvotes });

    if (!updated) {
      return { ok: false, error: "Comment not found" };
    }

    revalidatePath("/");
    return { ok: true, counts: updated };
  } catch {
    return { ok: false, error: "Failed to downvote" };
  }
}

export async function getVoteCounts(
  voteDetails: IVotingProps
): Promise<VoteCounts | null> {
  const { itemId, type } = voteDetails;

  if (!Number.isInteger(itemId) || itemId <= 0) {
    return null;
  }

  if (type === "post") {
    const [row] = await db
      .select({ upvotes: posts.upvotes, downvotes: posts.downvotes })
      .from(posts)
      .where(eq(posts.id, itemId));

    return row ?? null;
  }

  const [row] = await db
    .select({ upvotes: comments.upvotes, downvotes: comments.downvotes })
    .from(comments)
    .where(eq(comments.id, itemId));

  return row ?? null;
}