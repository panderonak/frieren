"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { type RefObject, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useOnClickOutside } from "usehooks-ts";
import { CommentVotes } from "@/components/comment-vote";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { CommentVote } from "@/db/schema";
import { formatTimeToNow } from "@/lib/formatTimeToNow";
import { client } from "@/lib/trpc";
import type { CommentRequest } from "@/lib/validators/comment";
import type { ExtendedComment, ReplyComment } from "@/types/db";

interface PostCommentProps {
  comment: ExtendedComment | ReplyComment; // Union type
  votesAmount: number;
  currentVote: CommentVote | undefined;
  postId: string;
}

export function PostComment({
  postId,
  comment,
  currentVote,
  votesAmount,
}: PostCommentProps) {
  const queryClient = useQueryClient();
  const commentRef = useRef<HTMLDivElement>(null);

  const [isReplying, setIsReplying] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors: isValid },
  } = useForm<CommentRequest>({
    defaultValues: {
      postId,
      replyToId: "",
      text: "",
    },
  });

  const { mutate: postComment, isPending } = useMutation({
    mutationFn: async (values: CommentRequest) => {
      const result = await client.comment.createComment.mutate(values);
      return result;
    },

    onError: () => {
      return toast(`Comment wasn't created successfully. Please try again.`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["infinite-comments", postId],
      });
      setIsReplying(false);
      reset();
    },
  });

  const onSubmit = (values: CommentRequest) => {
    postComment(values);
  };

  useOnClickOutside(commentRef as RefObject<HTMLDivElement>, () => {
    setIsReplying(false);
  });

  return (
    <div ref={commentRef} className="flex flex-col">
      <div className="flex items-center">
        <Avatar>
          <AvatarImage src={`${comment.author.image}`} />
          <AvatarFallback>
            {comment.author.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="ml-2 flex items-center gap-x-2">
          <p className="text-sm font-medium text-gray-900">
            u/{comment.author.username}
          </p>

          <p className="max-h-40 truncate text-xs text-zinc-500">
            {formatTimeToNow(new Date(comment.created_at))}
          </p>
        </div>
      </div>

      <p className="text-sm text-zinc-900 mt-2">{comment.text}</p>

      <div className="flex items-center gap-x-0.5">
        <CommentVotes
          commentId={comment.id}
          votesAmount={votesAmount}
          currentVote={currentVote}
        />

        <Button
          onClick={() => {
            setValue("replyToId", comment.id);
            setIsReplying(true);
          }}
          variant="ghost"
          size="icon"
        >
          <MessageSquare className="size-3.5" />
        </Button>
      </div>

      {isReplying ? (
        <div className="grid w-full gap-1.5">
          <Label htmlFor="comment">Reply</Label>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-2">
            <Textarea
              id="comment"
              {...register("text")}
              onFocus={(e) =>
                e.currentTarget.setSelectionRange(
                  e.currentTarget.value.length,
                  e.currentTarget.value.length,
                )
              }
              autoFocus
              rows={1}
              placeholder="What are your thoughts?"
            />

            <div className="mt-2 flex justify-end gap-2">
              <Button
                type="button"
                tabIndex={-1}
                variant="secondary"
                onClick={() => setIsReplying(false)}
              >
                Cancel
              </Button>
              <Button size="sm" type="submit" disabled={!isValid || isPending}>
                {isPending ? (
                  <>
                    <Spinner />
                    Posting...
                  </>
                ) : (
                  "Post"
                )}
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
