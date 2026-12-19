"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { groupMembers, groups } from "@/db/group";
import { db } from "@/lib/db";
import { createGroupSchema } from "./creategroup.validator";


export type CreateGroupActionState = {
  ok?: boolean;
  error?: string;
  groupId?: number;
  slug?: string;
};

export async function createGroupAction(input: {
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  privacy: "public" | "private";
}): Promise<CreateGroupActionState> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return { error: "You must be signed in to create a group." };
  }

  const parsed = createGroupSchema.safeParse({
    name: input.name,
    slug: input.slug,
    description: input.description ?? "",
    imageUrl: input.imageUrl ?? "",
    privacy: input.privacy,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid group details.",
    };
  }

  const normalizedSlug = parsed.data.slug.toLowerCase();

  const [existingSlug] = await db
    .select({ id: groups.id })
    .from(groups)
    .where(eq(groups.slug, normalizedSlug))
    .limit(1);

  if (existingSlug) {
    return { error: "That group slug is already taken." };
  }

  const createdGroup = await db.transaction(async (tx) => {
    const [group] = await tx
      .insert(groups)
      .values({
        name: parsed.data.name,
        slug: normalizedSlug,
        description: parsed.data.description || null,
        imageUrl: parsed.data.imageUrl || null,
        privacy: parsed.data.privacy,
        ownerId: userId,
      })
      .returning({ id: groups.id, slug: groups.slug });

    await tx.insert(groupMembers).values({
      groupId: group.id,
      userId,
      role: "owner",
    });

    return group;
  });

  revalidatePath("/groups");

  return {
    ok: true,
    groupId: createdGroup.id,
    slug: createdGroup.slug,
  };
}
