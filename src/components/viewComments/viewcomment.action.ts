"use server";

import { comments } from "@/db/comment";
import { db } from "@/lib/db";
import { and, desc, eq, lt } from "drizzle-orm";


const PAGE_SIZE = 10;

export type CommentItem = typeof comments.$inferSelect;

export async function getCommentsPageAction(params: {
  postId: number;
  cursorId?: number;
}): Promise<{
  items: CommentItem[];
  hasMore: boolean;
  nextCursorId: number | null;
}> {
  const conditions = [eq(comments.postId, params.postId)];

  if (params.cursorId !== undefined) {
    conditions.push(lt(comments.id, params.cursorId));
  }

  const rows = await db
    .select()
    .from(comments)
    .where(and(...conditions))
    .orderBy(desc(comments.id))
    .limit(PAGE_SIZE + 1);

  const hasMore = rows.length > PAGE_SIZE;
  const items = hasMore ? rows.slice(0, PAGE_SIZE) : rows;
  const nextCursorId = items.length > 0 ? items[items.length - 1].id : null;

  return {
    items,
    hasMore,
    nextCursorId,
  };
}

export async function getCommentsPageAction_v2({
  postId,
  cursorId,
}: {
  postId: number;
  cursorId?: number;
}) {
  console.log("Pagination action invoked:", {
    postId,
    cursorId,
  });

  const conditions = [eq(comments.postId, postId)];

  if (cursorId !== undefined) {
    conditions.push(lt(comments.id, cursorId));
  }

  const rows = await db
    .select()
    .from(comments)
    .where(and(...conditions))
    .orderBy(desc(comments.id))
    .limit(PAGE_SIZE + 1);

  console.log("Pagination query results:", rows.length);

  const hasMore = rows.length > PAGE_SIZE;
  const items = rows.slice(0, PAGE_SIZE);

  return {
    items,
    hasMore,
    nextCursorId: items.at(-1)?.id ?? null,
  };
}

export async function getAllCommentsByPostIdAction(
  postId: number
): Promise<CommentItem[]> {
  const response = await db
    .select()
    .from(comments)
    .where(eq(comments.postId, postId))
    .limit(10);
  console.log(response)
  return response;
}