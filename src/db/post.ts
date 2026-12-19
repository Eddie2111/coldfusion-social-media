import { pgTable, serial, text, integer, timestamp, pgEnum, index } from "drizzle-orm/pg-core";
import { groups } from "./group";

export const postPrivacyEnum = pgEnum("post_privacy", [
  "public",
  "private",
  "subscribed",
]);

export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    creatorId: text("creator_id").notNull(),
    groupId: integer("group_id").references(() => groups.id, {
      onDelete: "cascade",
    }),
    content: text("content"),
    imageUrl: text("image_url"),
    upvotes: integer("upvotes").default(0).notNull(),
    privacy: postPrivacyEnum("privacy").default("public").notNull(),
    downvotes: integer("downvotes").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("posts_group_id_idx").on(table.groupId)]
);