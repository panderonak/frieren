"use client";

import { PostFeed } from "@/components/post-feed";
import { INFINITE_SCROLL_PAGINATION_RESULTS } from "@/config";
import { db } from "@/db/db";

export async function GeneralFeed() {
  const posts = await db.query.post.findMany({
    with: {
      votes: true,
      author: true,
      comments: true,
      subreddit: true,
    },
    orderBy: ({ created_at }, { desc }) => [desc(created_at)],
    limit: INFINITE_SCROLL_PAGINATION_RESULTS,
  });

  return <PostFeed initialPosts={posts} />;
}
