CREATE TABLE "posts" (
	"id" serial PRIMARY KEY,
	"creator_id" text NOT NULL,
	"content" text,
	"image_url" text,
	"upvotes" integer DEFAULT 0 NOT NULL,
	"downvotes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
