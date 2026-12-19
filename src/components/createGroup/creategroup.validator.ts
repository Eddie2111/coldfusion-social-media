import { z } from "zod";

export const createGroupSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().optional(),
  imageUrl: z
    .string()
    .trim()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
  privacy: z.enum(["public", "private"]),
});
