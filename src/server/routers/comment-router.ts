import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import z from "zod";
import { comment, commentVote } from "@/db/schema";
import { CommentValidator } from "@/lib/validators/comment";
import { CommentVoteValidator } from "@/lib/validators/vote";
import { privateProcedure, t } from "@/server/trpc";

export const commentRouter = t.router({
  createComment: privateProcedure
    .input(CommentValidator)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;
      const { postId, text, replyToId } = input;

      try {
        await db.insert(comment).values({
          text,
          postId,
          authorId: user.id,
          replyToId,
        });

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;

        console.error("createComment(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Could not post to subreddit at this time. Please try later.",
        });
      }
    }),

  voteComment: privateProcedure
    .input(CommentVoteValidator)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;

      const { commentId: comment_Id, voteType } = input;

      try {
        const existingVote = await db.query.commentVote.findFirst({
          where: ({ userId, commentId }, { eq, and }) =>
            and(eq(userId, user.id), eq(commentId, comment_Id)),
        });

        if (existingVote) {
          // if vote type is the same as existing vote, delete the vote
          if (existingVote.type === voteType) {
            await db
              .delete(commentVote)
              .where(
                and(
                  eq(commentVote.commentId, comment_Id),
                  eq(commentVote.userId, user.id),
                ),
              );

            return { success: true };
          } else {
            // if vote type is different, update the vote

            await db
              .update(commentVote)
              .set({ type: voteType })
              .where(
                and(
                  eq(commentVote.commentId, comment_Id),
                  eq(commentVote.userId, user.id),
                ),
              );

            return { success: true };
          }
        }

        // if no existing vote, create a new vote
        await db.insert(commentVote).values({
          type: voteType,
          userId: user.id,
          commentId: comment_Id,
        });

        return new Response("OK");
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Could not post to subreddit at this time. Please try later.",
        });
      }
    }),

  getComments: privateProcedure
    .input(
      z.object({
        postId: z.uuid(),
        limit: z.number().min(1).max(100),
        cursor: z.number().nullish(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { db } = ctx;
      const { postId, limit, cursor } = input;

      try {
        const comments = await db.query.comment.findMany({
          where: ({ postId: commentPostId, replyToId }, { eq, isNull, and }) =>
            and(eq(commentPostId, postId), isNull(replyToId)), // Only top-level comments
          with: {
            author: true,
            votes: true,
            replies: {
              with: {
                author: true,
                votes: true,
              },
            },
          },
          limit: limit + 1,
          offset: cursor ?? 0,
          orderBy: [desc(comment.created_at)],
        });

        let nextCursor: number | undefined;

        if (comments.length > limit) {
          comments.pop();
          nextCursor = (cursor ?? 0) + limit;
        } else if (comments.length === limit) {
          nextCursor = (cursor ?? 0) + limit;
        }

        return { comments, nextCursor };
      } catch (error) {
        console.error("getComments(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Could not get comments at this time, please try again later.",
        });
      }
    }),
});
