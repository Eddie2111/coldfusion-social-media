ALTER TYPE "group_member_role" ADD VALUE 'admin' BEFORE 'moderator';--> statement-breakpoint
ALTER TABLE "group_members" ADD COLUMN "added_by_user_id" text;