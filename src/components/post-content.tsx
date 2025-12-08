import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CommentsSkeleton } from "@/app/(main)/f/[slug]/post/[postId]/page";
import { CommentsSection } from "@/components/comments-section";
import { EditorOutput } from "@/components/editor-output";
import PostVoteServer from "@/components/post-vote/post-vote-server";
import { PostVoteShell } from "@/components/post-vote-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/db/db";
import type { Post, User } from "@/db/schema";
import { formatTimeToNow } from "@/lib/formatTimeToNow";
import { getServerSession } from "@/lib/get-session";
import { redis } from "@/lib/redis";
import type { CachedPost } from "@/types/redis";

interface PostContentProps {
  params: Promise<{ postId: string | undefined }>;
}

export async function PostContent({ params }: PostContentProps) {
  const session = await getServerSession();

  const auth = session?.user;

  if (!auth) return redirect("/sign-in");

  const user = await db.query.user.findFirst({
    where: ({ id }, { eq }) => eq(id, auth.id),
  });

  if (!user) redirect("/sign-in");

  const { postId } = await params;

  if (typeof postId !== "string") return notFound();

  const cachedPost = (await redis.hgetall(`post:${postId}`)) as CachedPost;

  // let post: (Post & { votes: Vote[]; author: User }) | undefined;
  let post: (Post & { author: User }) | undefined;

  const hasCachedPost = cachedPost && Object.keys(cachedPost).length > 0;

  if (!hasCachedPost) {
    post = await db.query.post.findFirst({
      where: ({ id }, { eq }) => eq(id, postId),
      with: {
        // votes: true,
        author: true,
      },
    });
  }

  if (!post && !cachedPost) return notFound();

  return (
    <div>
      <div className="h-full flex flex-col sm:flex-row items-center sm:items-start justify-between">
        {/* Partial Pre-Rendering */}
        <Suspense fallback={<PostVoteShell />}>
          <PostVoteServer
            postId={post?.id ?? cachedPost.id}
            getData={async () => {
              return await db.query.post.findFirst({
                where: ({ id }, { eq }) => eq(id, postId),
                with: {
                  votes: true,
                },
              });
            }}
          />
        </Suspense>

        <div className="sm:w-0 w-full flex-1 px-2">
          <p className="max-h-40 mt-1 truncate text-xs text-gray-500">
            Posted by{" "}
            <span className="underline">
              u/{post?.author.username ?? cachedPost.authorUsername}
            </span>{" "}
            {formatTimeToNow(
              new Date(post?.created_at ?? cachedPost.createdAt),
            )}
          </p>
          <h1 className="text-3xl font-semibold py-2 leading-6 text-gray-900">
            {post?.title ?? cachedPost.title}
          </h1>

          <Suspense fallback={<ContentSkeleton />}>
            <EditorOutput
              content={JSON.stringify(post?.content ?? cachedPost.content)}
            />
          </Suspense>

          <Suspense fallback={<CommentsSkeleton />}>
            <CommentsSection postId={post?.id ?? cachedPost.id} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

function ContentSkeleton() {
  return (
    <div className="space-y-3 mb-6">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/5" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/5" />
        <div className="py-12">
          <Skeleton className="h-40 w-full" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}
