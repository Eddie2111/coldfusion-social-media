"use server";

import { posts } from "@/db/post";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const serverPostSchema = z
  .object({
    creatorId: z.string().trim().min(1),
    content: z.string().trim().nullable().optional(),
    imageUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
    upvotes: z.number().int().nonnegative().default(0),
    downvotes: z.number().int().nonnegative().default(0),
  })
  .refine((data) => Boolean(data.content) || Boolean(data.imageUrl), {
    message: "Provide either text content or an image URL",
  });

type CreatePostActionResult =
  | { ok: true; post: typeof posts.$inferSelect }
  | { ok: false; error: string };

export async function createPostAction(input: {
  creatorId: string;
  content?: string | null;
  imageUrl?: string | null;
  upvotes?: number;
  downvotes?: number;
  simulateFailure?: boolean;
}): Promise<CreatePostActionResult> {
  if (input.simulateFailure) {
    return { ok: false, error: "Simulated server failure" };
  }

  const parsed = serverPostSchema.safeParse({
    creatorId: input.creatorId,
    content: input.content || null,
    imageUrl: input.imageUrl || null,
    upvotes: input.upvotes ?? 0,
    downvotes: input.downvotes ?? 0,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid post data",
    };
  }

  try {
    const [inserted] = await db
      .insert(posts)
      .values({
        creatorId: parsed.data.creatorId,
        content: parsed.data.content ? parsed.data.content : null,
        imageUrl: parsed.data.imageUrl ? parsed.data.imageUrl : null,
        upvotes: parsed.data.upvotes,
        downvotes: parsed.data.downvotes,
      })
      .returning();

    revalidatePath("/");

    return { ok: true, post: inserted };
  } catch {
    return { ok: false, error: "Failed to insert post into database" };
  }
}


export async function createPostAction_v2(input: any) {
  // valdiation

    const parsed = serverPostSchema.safeParse({
    creatorId: input.creatorId,
    content: input.content || null,
    imageUrl: input.imageUrl || null,
    upvotes: input.upvotes ?? 0,
    downvotes: input.downvotes ?? 0,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid post data",
      post: {
        id: "12"
      }
    };
  }

  try {
    const [inserted] = await db
      .insert(posts)
      .values({
        creatorId: parsed.data.creatorId,
        content: parsed.data.content ? parsed.data.content : null,
        imageUrl: parsed.data.imageUrl ? parsed.data.imageUrl : null,
        upvotes: parsed.data.upvotes,
        downvotes: parsed.data.downvotes,
      })
      .returning();
    console.log(inserted);

    return { ok: true, post: inserted };
  } catch(err: any) {
    console.log(err)
    return { ok: false, error: "Failed to insert post into database" };
  }

}