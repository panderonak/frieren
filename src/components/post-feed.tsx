"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { useIntersectionObserver } from "usehooks-ts";
import { PostPreviewCard } from "@/components/post";
import { FeedSpinner } from "@/components/ui/spinner";
import { INFINITE_SCROLL_PAGINATION_RESULTS } from "@/config";
import { useSession } from "@/lib/auth-client";
import { client } from "@/lib/trpc";
import type { ExtendedPost } from "@/types/db";

interface PostFeedProps {
  initialPosts: ExtendedPost[];
  subredditName?: string;
}

export function PostFeed({ initialPosts, subredditName }: PostFeedProps) {
  const { data: user } = useSession();

  const { data, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["infinite-posts", subredditName],
      queryFn: async ({ pageParam }) => {
        const result = await client.subreddit.getPosts.query({
          limit: INFINITE_SCROLL_PAGINATION_RESULTS,
          cursor: pageParam,
          subredditName: subredditName ?? null,
        });

        return result;
      },
      getNextPageParam: (lastPage) => {
        // Return the nextCursor from your tRPC response
        return lastPage.nextCursor;
      },
      initialPageParam: 0,
      initialData: {
        pages: [
          {
            posts: initialPosts,
            nextCursor:
              initialPosts.length === INFINITE_SCROLL_PAGINATION_RESULTS
                ? INFINITE_SCROLL_PAGINATION_RESULTS
                : undefined,
          },
        ],
        pageParams: [0],
      },
    });

  const handleIntersection = useCallback(
    (isIntersecting: boolean) => {
      if (isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage],
  );

  const { ref } = useIntersectionObserver({
    threshold: 0.5,
    rootMargin: "200px",
    onChange: handleIntersection,
  });

  const posts = data?.pages.flatMap((page) => page.posts) ?? initialPosts;

  return (
    <ul className="flex flex-col col-span-2 mt-6 space-y-6">
      {posts.map((post, index) => {
        const votesAmount = post.votes.reduce((acc, vote) => {
          if (vote.type === "UP") return acc + 1;
          if (vote.type === "DOWN") return acc - 1;
          return acc;
        }, 0);

        const currentVote = post.votes.find(
          (vote) => vote.userId === user?.session.userId,
        );

        if (index === posts.length - 1) {
          return (
            <li key={post.id} ref={ref}>
              <PostPreviewCard
                post={post}
                commentAmount={post.comments.length}
                subredditName={post.subreddit.name}
                votesAmount={votesAmount}
                currentVote={currentVote}
              />
            </li>
          );
        } else {
          return (
            <li key={post.id}>
              <PostPreviewCard
                post={post}
                commentAmount={post.comments.length}
                subredditName={post.subreddit.name}
                votesAmount={votesAmount}
                currentVote={currentVote}
              />
            </li>
          );
        }
      })}

      {isFetchingNextPage && (
        <li className="flex justify-center">
          <FeedSpinner />
        </li>
      )}
    </ul>
  );
}
