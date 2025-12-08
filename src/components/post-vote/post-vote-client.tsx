"use client";

import { usePrevious } from "@mantine/hooks";
import { ArrowFatDownIcon, ArrowFatUpIcon } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { client } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import type { PostVoteRequest } from "@/lib/validators/vote";

interface PostVoteClientProps {
  postId: string;
  initialVotesAmount: number;
  initialVote?: "UP" | "DOWN" | null;
  isPostCard?: boolean;
}

export function PostVoteClient({
  initialVote,
  initialVotesAmount,
  postId,
  isPostCard,
}: PostVoteClientProps) {
  const [votesAmount, setVotesAmount] = useState<number>(initialVotesAmount);
  const [currentVote, setCurrentVote] = useState(initialVote);
  const prevVote = usePrevious(currentVote);

  // ensure sync with server
  useEffect(() => {
    setCurrentVote(initialVote);
  }, [initialVote]);

  const { mutate } = useMutation({
    mutationFn: async ({ postId, voteType }: PostVoteRequest) => {
      const result = await client.subreddit.voteSubredditPost.mutate({
        postId,
        voteType,
      });

      return result;
    },
    onMutate: ({ voteType }: PostVoteRequest) => {
      if (currentVote === voteType) {
        // User is voting the same way again, so remove their vote
        setCurrentVote(undefined);
        if (voteType === "UP") setVotesAmount((prev) => prev - 1);
        else if (voteType === "DOWN") setVotesAmount((prev) => prev + 1);
      } else {
        // User is voting in the opposite direction, so subtract 2
        setCurrentVote(voteType);
        if (voteType === "UP")
          setVotesAmount((prev) => prev + (currentVote ? 2 : 1));
        else if (voteType === "DOWN")
          setVotesAmount((prev) => prev - (currentVote ? 2 : 1));
      }
    },
    onError: ({ voteType }: PostVoteRequest) => {
      if (voteType === "UP") setVotesAmount((prev) => prev - 1);
      else setVotesAmount((prev) => prev + 1);

      // reset current vote
      setCurrentVote(prevVote);

      return toast.warning("Your vote was not registered. Please try again.");
    },
  });

  const vote = (voteType: "UP" | "DOWN") => {
    mutate({ postId, voteType });
  };

  return (
    <div
      className={cn(
        "flex items-center",
        isPostCard
          ? "gap-1 text-zinc-500"
          : "flex-col items-center gap-4 sm:gap-0 pr-6 sm:w-20 pb-4 sm:pb-0",
      )}
    >
      {/* Upvote */}
      <Button
        onClick={() => vote("UP")}
        size="icon"
        variant="ghost"
        className="h-auto w-auto p-0 hover:bg-transparent text-zinc-500 hover:text-emerald-600"
        aria-label="upvote"
      >
        <ArrowFatUpIcon
          weight={currentVote === "UP" ? "fill" : "regular"}
          className={cn("size-5.5 transition-colors", {
            "text-emerald-500": currentVote === "UP",
          })}
        />
      </Button>

      {/* Score */}
      <p className="text-sm font-medium min-w-[2ch] py-2 text-center text-zinc-600">
        {votesAmount}
      </p>

      {/* Downvote */}
      <Button
        onClick={() => vote("DOWN")}
        size="icon"
        variant="ghost"
        className="h-auto w-auto p-0 hover:bg-transparent text-zinc-500 hover:text-red-600"
        aria-label="downvote"
      >
        <ArrowFatDownIcon
          weight={currentVote === "DOWN" ? "fill" : "regular"}
          className={cn("size-5.5 transition-colors", {
            "text-red-500": currentVote === "DOWN",
          })}
        />
      </Button>
    </div>
  );
}
