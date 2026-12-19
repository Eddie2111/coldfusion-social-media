import { CreateComment } from "@/components/createComment";
import ViewComments from "@/components/viewComments";
import ViewPost from "@/components/viewPost";
import { comments } from "@/db/comment";
import { db } from "@/lib/db";
import { Suspense } from "react";
import { and, desc, eq, lt } from "drizzle-orm";
import { Voting } from "@/components/voting";
import { FeedClient } from "@/components/viewPosts/viewPost.component";
import FeedPage from "@/components/viewPosts";
import LoginPage from "@/components/login";
import SigninPage from "@/components/createUser";
import CreateGroupModalButton from "@/components/createGroup";

export default function TestPage() {
  return (
    <div>
      <CreateGroupModalButton />
    </div>
  )
}