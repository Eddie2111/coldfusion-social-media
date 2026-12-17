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

export default function TestPage() {
  return (
    <div>
      <CreateComment postId={1} defaultCreatorId={"1"} />
      <ViewComments _postId={1} />
    </div>
  )
}