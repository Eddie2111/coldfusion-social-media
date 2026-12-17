import { z } from "zod";

export const createPostSchema = z
  .object({
    creatorId: z.string().trim().min(1, "Creator ID is required"),
    content: z.string().trim().optional(),
    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),
    upvotes: z.number().int().nonnegative().default(0),
    downvotes: z.number().int().nonnegative().default(0),
  })
  .refine(
    (data) => Boolean(data.content) || Boolean(data.imageUrl),
    {
      message: "Provide either text content or an image URL",
      path: ["content"],
    }
  );