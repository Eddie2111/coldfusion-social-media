"use server";

import { and, desc, eq, lt, or } from "drizzle-orm";
import { posts } from "@/db/post";
import { db } from "@/lib/db";

const PAGE_SIZE = 10;

export type PostItem = typeof posts.$inferSelect;

export interface PostCursor {
  createdAt: string;
  id: number;
}

export async function getPostsPageAction(params?: {
  cursor?: PostCursor | null;
  limit?: number;
}): Promise<{
  items: PostItem[];
  hasMore: boolean;
  nextCursor: PostCursor | null;
}> {
  const pageSize = params?.limit ?? PAGE_SIZE;
  const cursor = params?.cursor;

  const orderClause = [desc(posts.createdAt), desc(posts.id)];

  let query = db.select().from(posts).$dynamic();

  if (cursor) {
    const cursorDate = new Date(cursor.createdAt);
    query = query.where(
      or(
        lt(posts.createdAt, cursorDate),
        and(eq(posts.createdAt, cursorDate), lt(posts.id, cursor.id))
      )
    );
  }

  const rows = await query.orderBy(...orderClause).limit(pageSize + 1);

  const hasMore = rows.length > pageSize;
  const items = hasMore ? rows.slice(0, pageSize) : rows;
  const lastItem = items[items.length - 1];

  const nextCursor: PostCursor | null = lastItem
    ? {
        createdAt: lastItem.createdAt.toISOString(),
        id: lastItem.id,
      }
    : null;

  return {
    items,
    hasMore,
    nextCursor,
  };
}