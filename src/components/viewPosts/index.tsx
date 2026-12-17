import { Suspense } from "react";
import { getPostsPageAction } from "./viewPost.action";
import { FeedClient } from "./viewPost.component";

async function InitialFeed() {
  "use cache";

  const initialPage = await getPostsPageAction({ limit: 10 });

  return (
    <FeedClient
      initialPosts={initialPage.items}
      initialHasMore={initialPage.hasMore}
      initialCursor={initialPage.nextCursor}
    />
  );
}

export default function FeedPage() {
  return (
    <main className="min-h-screen bg-black px-4 py-8 text-zinc-100">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-sm text-zinc-400">
            Loading feed...
          </div>
        }
      >
        <InitialFeed />
      </Suspense>
    </main>
  );
}