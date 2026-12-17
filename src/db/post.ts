import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const postPrivacyEnum = pgEnum("post_privacy", [
  "public",
  "private",
  "subscribed",
]);

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  creatorId: text("creator_id").notNull(),
  content: text("content"),
  imageUrl: text("image_url"),
  upvotes: integer("upvotes").default(0).notNull(),
  privacy: postPrivacyEnum("privacy").default("public").notNull(),
  downvotes: integer("downvotes").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});