"use client";

import { usePrevious } from "@mantine/hooks";
import { useMutation } from "@tanstack/react-query";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { CommentVote } from "@/db/schema";
import { client } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import type { CommentVoteRequest } from "@/lib/validators/vote";

type PartialVote = Pick<CommentVote, "type">;

interface CommentVoteProps {
  commentId: string;
  votesAmount: number;
  currentVote?: PartialVote;
}

export function CommentVotes({
  commentId,
  votesAmount: _votesAmount,
  currentVote: _currentVote,
}: CommentVoteProps) {
  const [votesAmount, setVotesAmount] = useState<number>(_votesAmount);
  const [currentVote, setCurrentVote] = useState<PartialVote | undefined>(
    _currentVote,
  );

  const prevVote = usePrevious(currentVote);

  const { mutate } = useMutation({
    mutationFn: async (values: CommentVoteRequest) => {
      const result = await client.comment.voteComment.mutate(values);
      return result;
    },
    onError: ({ voteType }: CommentVoteRequest) => {
      if (voteType === "UP") setVotesAmount((prev) => prev - 1);
      else setVotesAmount((prev) => prev + 1);

      // reset current vote
      setCurrentVote(prevVote);

      toast.warning("Your vote was not registered. Please try again.");
    },
    onMutate: ({ voteType }: CommentVoteRequest) => {
      if (currentVote?.type === voteType) {
        // User is voting the same way again, so remove their vote
        setCurrentVote(undefined);
        if (voteType === "UP") setVotesAmount((prev) => prev - 1);
        else if (voteType === "DOWN") setVotesAmount((prev) => prev + 1);
      } else {
        // User is voting in the opposite direction, so subtract 2
        setCurrentVote({ type: voteType });
        if (voteType === "UP")
          setVotesAmount((prev) => prev + (currentVote ? 2 : 1));
        else if (voteType === "DOWN")
          setVotesAmount((prev) => prev - (currentVote ? 2 : 1));
      }
    },
  });

  const vote = (voteType: "UP" | "DOWN") => {
    mutate({ commentId, voteType });
  };

  return (
    <div className="flex gap-x-0.5 items-center">
      {/* upvote */}
      <Button
        onClick={() => vote("UP")}
        size="icon"
        variant="ghost"
        aria-label="upvote"
      >
        <ArrowBigUp
          className={cn("size-5 text-zinc-700", {
            "text-emerald-500 fill-emerald-500": currentVote?.type === "UP",
          })}
        />
      </Button>

      {/* score */}
      <p className="text-center py-2 px-1 font-medium text-xs text-zinc-900">
        {votesAmount}
      </p>

      {/* downvote */}
      <Button
        onClick={() => vote("DOWN")}
        size="icon"
        className={cn({
          "text-emerald-500": currentVote?.type === "DOWN",
        })}
        variant="ghost"
        aria-label="downvote"
      >
        <ArrowBigDown
          className={cn("size-5 text-zinc-700", {
            "text-red-500 fill-red-500": currentVote?.type === "DOWN",
          })}
        />
      </Button>
    </div>
  );
}
