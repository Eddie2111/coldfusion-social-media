import { z } from "zod";

export const createCommentSchema = z.object({
  postId: z.coerce
    .number()
    .int("Post ID must be an integer")
    .positive("Post ID must be greater than 0"),
  creatorId: z.string().trim().min(1, "Creator ID is required"),
  content: z.string().trim().min(1, "Comment cannot be empty"),
  upvotes: z.number().int().nonnegative().default(0),
  downvotes: z.number().int().nonnegative().default(0),
});