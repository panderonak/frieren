"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { useIntersectionObserver } from "usehooks-ts";
import { CommentsSkeleton } from "@/app/(main)/f/[slug]/post/[postId]/page";
import { CreateComment } from "@/components/create-comment";
import { PostComment } from "@/components/post-comment";
import { FeedSpinner } from "@/components/ui/spinner";
import { COMMENTS_LIMIT } from "@/config";
import { useSession } from "@/lib/auth-client";
import { client } from "@/lib/trpc";
import type { CommentWithRelations } from "@/types/db";

interface CommentsSectionProps {
  postId: string;
}

// Extract helper outside component to prevent re-creation on every render
function getVoteData(votes: CommentWithRelations["votes"], userId: string) {
  // Calculate net votes: UP adds 1, DOWN subtracts 1
  const votesAmount = votes.reduce((acc, vote) => {
    if (vote.type === "UP") return acc + 1;
    if (vote.type === "DOWN") return acc - 1;
    return acc;
  }, 0);

  // Find if current user has voted on this comment
  const currentVote = votes.find((vote) => vote.userId === userId);
  return { votesAmount, currentVote };
}

export function CommentsSection({ postId }: CommentsSectionProps) {
  const { data: session, isPending } = useSession();

  const auth = session?.user;

  // Infinite query fetches comments in pages, caching by postId
  const {
    data,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ["infinite-comments", postId],
    // pageParam tracks cursor position for pagination
    queryFn: async ({ pageParam = 0 }) =>
      client.comment.getComments.query({
        postId,
        limit: COMMENTS_LIMIT,
        cursor: pageParam as number | null,
      }),
    // Return undefined when no more pages (stops infinite scroll)
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    initialPageParam: 0,
    // Only fetch when user is authenticated
    enabled: !!auth,
  });

  // Trigger next page fetch when sentinel element enters viewport
  const handleIntersection = useCallback(
    (isIntersecting: boolean) => {
      if (isIntersecting && hasNextPage && !isFetchingNextPage) {
        void fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage],
  );

  // Observe last comment element for infinite scroll trigger
  const { ref } = useIntersectionObserver({
    threshold: 0.2,
    rootMargin: "200px", // Trigger 200px before entering viewport
    onChange: handleIntersection,
  });

  // Flatten paginated data into single array (only recompute when pages change)
  // Type is inferred from query response to avoid type mismatch
  const comments = useMemo(
    () => data?.pages.flatMap((page) => page.comments) ?? [],
    [data?.pages],
  );

  // Guard: Require authentication to view comments
  if (!auth) {
    return (
      <div className="text-center py-6 text-gray-500">
        Please{" "}
        <a href="/sign-in" className="underline text-blue-500">
          sign in
        </a>{" "}
        to view and post comments.
      </div>
    );
  }

  // Show spinner during initial data fetch
  if (isLoading) {
    return <CommentsSkeleton />;
  }

  // Display error message if query fails
  if (isError) {
    return (
      <div className="text-center py-6 text-red-500">
        Failed to load comments: {error?.message ?? "Unknown error"}
      </div>
    );
  }

  // Show empty state when no comments exist
  if (comments.length === 0) {
    return (
      <div className="flex flex-col gap-y-4 mt-4">
        <hr className="w-full h-px my-6" />
        <CreateComment postId={postId} />
        <p className="text-center font-medium text-gray-500 py-4">
          No comments yet… be humanity’s first voice in this thread!
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-y-4 mt-4">
      <hr className="w-full h-px my-6" />
      <CreateComment postId={postId} />

      <div className="flex flex-col gap-y-6 mt-4">
        {comments.map((comment, index) => {
          // Calculate vote totals and user's vote status
          const { votesAmount, currentVote } = getVoteData(
            comment.votes,
            auth.id,
          );

          const isLastComment = index === comments.length - 1;

          // Sort replies by date (newest first) without mutating original array
          const sortedReplies = [...comment.replies].sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime(),
          );

          return (
            <div
              key={comment.id}
              className="flex flex-col"
              // Attach observer ref only to last comment when more pages exist
              ref={isLastComment && hasNextPage ? ref : undefined}
            >
              {/* Top-level comment */}
              <div className="mb-2">
                <PostComment
                  comment={comment}
                  currentVote={currentVote}
                  votesAmount={votesAmount}
                  postId={postId}
                />
              </div>

              {/* Nested replies with indentation */}
              {sortedReplies.length > 0 && (
                <div className="flex flex-col gap-y-2">
                  {sortedReplies.map((reply) => {
                    const { votesAmount: replyVotes, currentVote: replyVote } =
                      getVoteData(reply.votes, auth.id);

                    return (
                      <div
                        key={reply.id}
                        className="ml-2 py-2 pl-4 border-l-2 border-zinc-200"
                      >
                        <PostComment
                          comment={reply}
                          currentVote={replyVote}
                          votesAmount={replyVotes}
                          postId={postId}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Show spinner while fetching additional pages */}
        {isFetchingNextPage && (
          <div className="flex justify-center py-4">
            <FeedSpinner />
          </div>
        )}
      </div>
    </div>
  );
}
