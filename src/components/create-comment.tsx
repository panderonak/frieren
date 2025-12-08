"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { InfiniteData } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth-client";
import { client } from "@/lib/trpc";
import {
  type CommentRequest,
  CommentValidator,
} from "@/lib/validators/comment";
import type {
  CommentWithRelations,
  InfiniteCommentsResponse,
} from "@/types/db";

interface CreateCommentProps {
  postId: string;
  replyToId?: string;
}

export function CreateComment({ postId, replyToId }: CreateCommentProps) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isValid, errors },
  } = useForm<CommentRequest>({
    resolver: zodResolver(CommentValidator),
    mode: "onChange",
    defaultValues: {
      postId,
      text: "",
      replyToId,
    },
  });

  // Mutation hook for creating comments with optimistic UI updates
  const { mutate: createComment, isPending: isPosting } = useMutation({
    mutationFn: (commentData: CommentRequest) =>
      client.comment.createComment.mutate(commentData),

    // Optimistically update UI before server response
    onMutate: async (submittedComment) => {
      // Cancel ongoing queries to prevent race conditions
      await queryClient.cancelQueries({
        queryKey: ["infinite-comments", postId],
      });

      // Store previous state for rollback on error
      const previousCommentsData = queryClient.getQueryData<
        InfiniteData<InfiniteCommentsResponse>
      >(["infinite-comments", postId]);

      // Create temporary comment object for immediate display
      const optimisticComment = {
        id: `temp-${Date.now()}`,
        text: submittedComment.text,
        postId: submittedComment.postId,
        replyToId: submittedComment.replyToId ?? null,
        authorId: session?.user.id ?? "temp-user",
        created_at: new Date(),
        updated_at: new Date(),
        author: session?.user
          ? {
              id: session.user.id,
              name: session.user.name,
              email: session.user.email,
              image: session.user.image,
              username: session.user.username,
            }
          : {
              id: "temp-user",
              name: "Anonymous",
              email: "",
              image: null,
              username: "anonymous",
            },
        votes: [],
        replies: [],
        isOptimistic: true,
      } as CommentWithRelations & { isOptimistic?: boolean };

      // Update cache with optimistic comment
      queryClient.setQueryData<InfiniteData<InfiniteCommentsResponse>>(
        ["infinite-comments", postId],
        (cachedCommentsData) => {
          if (!cachedCommentsData) return cachedCommentsData;

          const isReply = Boolean(submittedComment.replyToId);

          if (isReply) {
            // SCENARIO 1: Adding a reply to an existing comment
            // Search through all pages to find the parent comment
            const updatedPages = cachedCommentsData.pages.map((page) => ({
              ...page,
              comments: page.comments.map((existingComment) => {
                // Found the parent comment?
                if (existingComment.id === submittedComment.replyToId) {
                  return {
                    ...existingComment,
                    replies: [optimisticComment, ...existingComment.replies],
                  };
                }
                return existingComment;
              }),
            }));

            return { ...cachedCommentsData, pages: updatedPages };
          } else {
            // SCENARIO 2: Adding a top-level comment
            // Only add to the first page (most recent)
            const updatedPages = cachedCommentsData.pages.map(
              (page, pageIndex) => {
                if (pageIndex === 0) {
                  return {
                    ...page,
                    comments: [optimisticComment, ...page.comments],
                  };
                }
                return page;
              },
            );

            return { ...cachedCommentsData, pages: updatedPages };
          }
        },
      );

      return { previousCommentsData };
    },

    // Rollback optimistic update on failure
    onError: (_error, _submittedComment, mutationContext) => {
      if (mutationContext?.previousCommentsData) {
        queryClient.setQueryData(
          ["infinite-comments", postId],
          mutationContext.previousCommentsData,
        );
      }
      toast.error("Comment couldn't be posted. Please try again.");
    },

    // Refresh data from server on success
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["infinite-comments", postId],
      });
      reset();
      toast.success("Your comment has been posted!");
    },
  });

  const onSubmit = (values: CommentRequest) => {
    createComment(values);
  };

  return (
    <div className="grid w-full gap-1.5">
      <Label htmlFor="comment" className="font-semibold text-2xl">
        Comments
      </Label>
      <div className="mt-2">
        <form onSubmit={handleSubmit(onSubmit)} className="mt-2">
          <Textarea
            {...register("text")}
            id="comment"
            rows={3}
            placeholder="What are your thoughts?"
            disabled={isPosting}
          />
          {errors.text && (
            <p className="text-sm text-red-500 mt-1">{errors.text.message}</p>
          )}

          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" type="submit" disabled={!isValid || isPosting}>
              {isPosting ? (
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
    </div>
  );
}
