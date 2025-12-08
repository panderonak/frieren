import { Suspense } from "react";
import { PostContent } from "@/components/post-content";
import { PostVoteShell } from "@/components/post-vote-shell";
import { Skeleton } from "@/components/ui/skeleton";

interface PageProps {
  params: Promise<{
    postId: string | undefined;
  }>;
}

const Page = ({ params }: PageProps) => {
  return (
    <Suspense fallback={<PostContentSkeleton />}>
      <PostContent params={params} />
    </Suspense>
  );
};

export default Page;

export function PostContentSkeleton() {
  return (
    <div>
      <div className="h-full flex flex-col sm:flex-row items-center sm:items-start justify-between">
        {/* Vote skeleton */}
        <PostVoteShell />

        {/* Content skeleton */}
        <div className="sm:w-0 w-full flex-1 bg-white p-4 rounded-sm">
          {/* Post metadata */}
          <div className="flex items-center gap-2 text-sm mb-2">
            <Skeleton className="h-4 w-16" /> {/* "Posted by" */}
            <Skeleton className="h-4 w-24" /> {/* username */}
            <Skeleton className="h-4 w-20" /> {/* time */}
          </div>

          {/* Title */}
          <Skeleton className="h-8 w-3/4 mb-4" />

          {/* Content */}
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

          {/* Comments skeleton */}
          <CommentsSkeleton />
        </div>
      </div>
    </div>
  );
}

export function CommentsSkeleton() {
  return (
    <div className="flex flex-col gap-y-4 mt-4">
      {/* Divider */}
      <hr className="w-full h-px my-6" />

      {/* CreateComment placeholder */}
      <div className="flex items-start gap-x-3">
        <Skeleton className="h-10 w-10 rounded-full" /> {/* Avatar */}
        <Skeleton className="h-12 w-full rounded-md" /> {/* Input box */}
      </div>

      {/* Comments section */}
      <div className="flex flex-col gap-y-6 mt-4">
        {[...Array(3)].map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
          <div key={i} className="flex flex-col">
            {/* Top-level comment */}
            <div className="mb-2 flex items-start gap-x-3">
              <Skeleton className="h-8 w-8 rounded-full" /> {/* Avatar */}
              <div className="flex flex-col gap-y-2 w-full">
                <Skeleton className="h-4 w-1/3" /> {/* Username */}
                <Skeleton className="h-4 w-5/6" /> {/* Comment line 1 */}
                <Skeleton className="h-4 w-2/3" /> {/* Comment line 2 */}
                <div className="flex gap-x-2 mt-2">
                  <Skeleton className="h-4 w-8" /> {/* Upvote */}
                  <Skeleton className="h-4 w-8" /> {/* Downvote */}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Loading spinner placeholder */}
        <div className="flex justify-center mt-4">
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>
      </div>
    </div>
  );
}
