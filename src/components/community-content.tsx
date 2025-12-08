import { notFound, redirect } from "next/navigation";
import { MaxWidthWrapper } from "@/components/max-width-wrapper";
import { MiniCreatePost } from "@/components/mini-create-post";
import { PostFeed } from "@/components/post-feed";
import { INFINITE_SCROLL_PAGINATION_RESULTS } from "@/config";
import { db } from "@/db/db";
import { getServerSession } from "@/lib/get-session";

interface CommunityContentProps {
  params: Promise<{
    slug: string | string[] | undefined;
  }>;
}

export async function CommunityContent({ params }: CommunityContentProps) {
  const { slug } = await params;

  if (typeof slug !== "string") return notFound();

  const session = await getServerSession();

  const auth = session?.user;

  if (!auth) return redirect("/sign-in");

  const user = await db.query.user.findFirst({
    where: ({ id }, { eq }) => eq(id, auth.id),
  });

  if (!user) redirect("/sign-in");

  const subreddit = await db.query.subreddit.findFirst({
    where: ({ name }, { eq }) => eq(name, slug),
  });

  if (!subreddit) return notFound();

  if (!subreddit) return notFound();

  const initialPosts = await db.query.post.findMany({
    where: ({ subredditId }, { eq }) => eq(subredditId, subreddit.id),
    with: {
      author: true,
      votes: true,
      comments: true,
      subreddit: true,
    },
    limit: INFINITE_SCROLL_PAGINATION_RESULTS,
    offset: 0,
    orderBy: ({ created_at }, { desc }) => [desc(created_at)],
  });

  return (
    <MaxWidthWrapper>
      <h1 className="font-bold text-3xl md:text-4xl h-14">
        f/{subreddit.name}
      </h1>
      <MiniCreatePost session={session} />
      <PostFeed initialPosts={initialPosts} subredditName={subreddit.name} />
    </MaxWidthWrapper>
  );
}
