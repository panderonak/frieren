import { redirect } from "next/navigation";
import { PostFeed } from "@/components/post-feed";
import { INFINITE_SCROLL_PAGINATION_RESULTS } from "@/config";
import { db } from "@/db/db";
import { getServerSession } from "@/lib/get-session";

export async function CustomFeed() {
  const session = await getServerSession();

  const auth = session?.user;

  if (!auth) return redirect("/sign-in");

  const user = await db.query.user.findFirst({
    where: ({ id }, { eq }) => eq(id, auth.id),
  });

  if (!user) redirect("/sign-in");

  const followedCommunities = await db.query.subscription.findMany({
    where: ({ userId }, { eq }) => eq(userId, user.id),
    with: {
      subreddit: true,
    },
  });

  // Extract subreddit IDs
  const followedCommunitiesIds = followedCommunities.map(
    (sub) => sub.subreddit.id,
  );

  const posts = await db.query.post.findMany({
    where: ({ subredditId }, { inArray }) =>
      inArray(subredditId, followedCommunitiesIds),
    orderBy: ({ created_at }, { desc }) => [desc(created_at)],
    with: {
      votes: true,
      author: true,
      comments: true,
      subreddit: true,
    },
    limit: INFINITE_SCROLL_PAGINATION_RESULTS,
  });

  return <PostFeed initialPosts={posts} />;
}
