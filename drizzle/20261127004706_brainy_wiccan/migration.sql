CREATE TYPE "post_privacy" AS ENUM('public', 'private', 'subscribed');--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "privacy" "post_privacy" DEFAULT 'public'::"post_privacy" NOT NULL;