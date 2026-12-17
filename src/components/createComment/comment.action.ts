"use server";

import { comments } from "@/db/comment";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { createCommentSchema } from "./comment.validator";

export type CreateCommentActionResult =
  | { ok: true; comment: typeof comments.$inferSelect }
  | { ok: false; error: string };

export async function createCommentAction(input: {
  postId: number | string;
  creatorId: string;
  content: string;
  upvotes?: number;
  downvotes?: number;
}): Promise<CreateCommentActionResult> {
  const parsed = createCommentSchema.safeParse({
    postId: input.postId,
    creatorId: input.creatorId,
    content: input.content,
    upvotes: input.upvotes ?? 0,
    downvotes: input.downvotes ?? 0,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid comment data",
    };
  }

  try {
    const [inserted] = await db
      .insert(comments)
      .values({
        postId: parsed.data.postId,
        creatorId: parsed.data.creatorId,
        content: parsed.data.content,
        upvotes: parsed.data.upvotes,
        downvotes: parsed.data.downvotes,
      })
      .returning();

    revalidatePath("/");

    return { ok: true, comment: inserted };
  } catch(err: any) {
    console.log(err)
    return { ok: false, error: "Failed to save comment to database" };
  }
}