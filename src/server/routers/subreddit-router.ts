import { TRPCError } from "@trpc/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import z from "zod";
import { CACHE_AFTER_UPVOTES } from "@/config";
import { post, subreddit, subscription, vote } from "@/db/schema";
import { redis } from "@/lib/redis";
import { PostValidator } from "@/lib/validators/post";
import {
  SubredditSubscriptionValidator,
  SubredditValidator,
} from "@/lib/validators/subreddit";
import { PostVoteValidator } from "@/lib/validators/vote";
import { privateProcedure, t } from "@/server/trpc";
import type { CachedPost } from "@/types/redis";

export const subredditRouter = t.router({
  createSubreddit: privateProcedure
    .input(SubredditValidator)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;
      const { name } = input;

      try {
        const subredditExists = await db.query.subreddit.findFirst({
          where: ({ name: subredditName }, { eq }) => eq(subredditName, name),
        });

        if (subredditExists) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Subreddit with this name already exists.",
          });
        }

        const [createdSubreddit] = await db
          .insert(subreddit)
          .values({
            name,
            creatorId: user.id,
          })
          .returning({ id: subreddit.id, name: subreddit.name });

        await db.insert(subscription).values({
          userId: user.id,
          subredditId: createdSubreddit.id,
        });

        return {
          success: true,
          message: "Your community has been created successfully.",
          name: createdSubreddit.name,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;

        console.error("createSubreddit(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create Subreddit.",
        });
      }
    }),

  subscribeSubreddit: privateProcedure
    .input(SubredditSubscriptionValidator)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;
      const { subredditId } = input;

      try {
        const subscriptionExists = await db.query.subscription.findFirst({
          where: ({ subredditId: subreddit_Id, userId }, { eq, and }) =>
            and(eq(subreddit_Id, subredditId), eq(userId, user.id)),
        });

        if (subscriptionExists) {
          throw new TRPCError({
            code: "CONFLICT",
            message: `You've already subscribed to this subreddit.`,
          });
        }

        const [subscribed] = await db
          .insert(subscription)
          .values({
            subredditId,
            userId: user.id,
          })
          .returning({ id: subscription.subredditId });

        return {
          success: true,
          message: "You have successfully subscribed to this community.",
          subredditId: subscribed.id,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;

        console.error("subscribeSubreddit(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to subscribed this Subreddit.",
        });
      }
    }),

  unsubscribeSubreddit: privateProcedure
    .input(SubredditSubscriptionValidator)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;
      const { subredditId } = input;

      try {
        const subscriptionExists = await db.query.subscription.findFirst({
          where: ({ subredditId: subreddit_Id, userId }, { eq, and }) =>
            and(eq(subreddit_Id, subredditId), eq(userId, user.id)),
        });

        if (!subscriptionExists) {
          throw new TRPCError({
            code: "CONFLICT",
            message: `You've not been subscribed to this subreddit, yet.`,
          });
        }

        await db
          .delete(subscription)
          .where(
            and(
              eq(subscription.subredditId, subredditId),
              eq(subscription.userId, user.id),
            ),
          );

        return {
          success: true,
          message: "You have successfully unsubscribed to this community.",
          name: subredditId,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;

        console.error("unsubscribeSubreddit(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to unsubscribed this Subreddit.",
        });
      }
    }),

  createSubredditPost: privateProcedure
    .input(PostValidator)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;

      const { content, subredditId: subreddit_Id, title } = input;

      try {
        const subscription = await db.query.subscription.findFirst({
          where: ({ subredditId, userId }, { eq, and }) =>
            and(eq(subredditId, subreddit_Id), eq(userId, user.id)),
        });

        if (!subscription) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You must be subscribed to perform this action.",
          });
        }

        const [createdPost] = await db
          .insert(post)
          .values({
            title,
            content,
            authorId: user.id,
            subredditId: subreddit_Id,
          })
          .returning({ id: post.id });

        return {
          success: true,
          message: "Post created successfully.",
          post: createdPost.id,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;

        console.error("createSubreddit(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not post at this time, please try again later.",
        });
      }
    }),

  getPosts: privateProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100), // Changed from string to number
        cursor: z.number().nullish(), // Changed from "page" to "cursor"
        subredditName: z.string().nullish().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { db, user } = ctx;
      const { limit, cursor, subredditName } = input;

      try {
        if (subredditName) {
          const subredditExists = await db.query.subreddit.findFirst({
            where: ({ name }, { eq }) => eq(name, subredditName),
          });

          if (!subredditExists) {
            throw new TRPCError({
              code: "CONFLICT",
              message: `This subreddit doesn't exists.`,
            });
          }

          const posts = await db.query.post.findMany({
            where: ({ subredditId }, { eq }) =>
              eq(subredditId, subredditExists.id),
            with: {
              subreddit: true,
              votes: true,
              author: true,
              comments: true,
            },
            limit: limit + 1,
            offset: cursor ?? 0,
            orderBy: [desc(post.created_at)],
          });

          let nextCursor: number | undefined;

          if (posts.length > limit) {
            posts.pop(); // Remove the extra post
            nextCursor = (cursor ?? 0) + limit; // Calculate next cursor
          }

          return { posts, nextCursor }; // Return both posts AND cursor
        } else {
          const followedCommunities = await db.query.subscription.findMany({
            where: ({ userId }, { eq }) => eq(userId, user.id),
            with: { subreddit: true },
          });

          const followedCommunitiesIds = followedCommunities
            .map((sub) => sub.subredditId)
            .filter((id): id is string => id !== null);

          const posts = await db.query.post.findMany({
            where: inArray(post.subredditId, followedCommunitiesIds),
            with: {
              subreddit: true,
              votes: true,
              author: true,
              comments: true,
            },
            limit: limit + 1,
            offset: cursor ?? 0,
            orderBy: [desc(post.created_at)],
          });

          let nextCursor: number | undefined;

          if (posts.length > limit) {
            posts.pop();
            nextCursor = (cursor ?? 0) + limit;
          }

          return { posts, nextCursor };
        }
      } catch (error) {
        if (error instanceof TRPCError) throw error;

        console.error("getPosts(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Could not get the posts at this time, please try again later.",
        });
      }
    }),

  voteSubredditPost: privateProcedure
    .input(PostVoteValidator)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;

      const { postId: post_Id, voteType } = input;

      try {
        const existingVote = await db.query.vote.findFirst({
          where: ({ userId, postId }, { eq, and }) =>
            and(eq(userId, user.id), eq(postId, post_Id)),
        });

        const post = await db.query.post.findFirst({
          where: ({ id }, { eq }) => eq(id, post_Id),
          with: {
            author: true,
            votes: true,
          },
        });

        if (!post) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Post not found",
          });
        }

        if (existingVote) {
          // if vote type is the same as existing vote, delete the vote
          if (existingVote.type === voteType) {
            await db
              .delete(vote)
              .where(and(eq(vote.postId, post_Id), eq(vote.userId, user.id)));

            // Recount the votes
            const votesAmount = post.votes.reduce((acc, vote) => {
              if (vote.type === "UP") return acc + 1;
              if (vote.type === "DOWN") return acc - 1;
              return acc;
            }, 0);

            if (votesAmount >= CACHE_AFTER_UPVOTES) {
              const cachePayload: CachedPost = {
                id: post.id,
                title: post.title,
                authorUsername: post.author.username ?? "",
                content: JSON.stringify(post.content),
                currentVote: null,
                createdAt: post.created_at,
              };

              await redis.hset(`post:${post_Id}`, cachePayload); // Store the post data as a hash
            }

            return { success: true };
          }

          // if vote type is different, update the vote
          await db
            .update(vote)
            .set({ type: voteType })
            .where(and(eq(vote.postId, post_Id), eq(vote.userId, user.id)));

          // Recount the votes
          const votesAmount = post.votes.reduce((acc, vote) => {
            if (vote.type === "UP") return acc + 1;
            if (vote.type === "DOWN") return acc - 1;
            return acc;
          }, 0);

          if (votesAmount >= CACHE_AFTER_UPVOTES) {
            const cachePayload: CachedPost = {
              // authorUsername: post.author.username ?? '',
              authorUsername: post.author.username ?? "",
              content: JSON.stringify(post.content),
              id: post.id,
              title: post.title,
              currentVote: voteType,
              createdAt: post.created_at,
            };

            await redis.hset(`post:${post_Id}`, cachePayload); // Store the post data as a hash
          }

          return { success: true };
        }

        // if no existing vote, create a new vote
        await db.insert(vote).values({
          type: voteType,
          userId: user.id,
          postId: post_Id,
        });

        // Recount the votes
        const votesAmount = post.votes.reduce((acc, vote) => {
          if (vote.type === "UP") return acc + 1;
          if (vote.type === "DOWN") return acc - 1;
          return acc;
        }, 0);

        if (votesAmount >= CACHE_AFTER_UPVOTES) {
          const cachePayload: CachedPost = {
            // authorUsername: post.author.username ?? '',
            authorUsername: post.author.username ?? "",
            content: JSON.stringify(post.content),
            id: post.id,
            title: post.title,
            currentVote: voteType,
            createdAt: post.created_at,
          };

          await redis.hset(`post:${post_Id}`, cachePayload); // Store the post data as a hash
        }

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not process vote at this time. Please try later",
        });
      }
    }),

  searchCommunity: privateProcedure
    .input(
      z.object({
        q: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { db } = ctx;
      const { q } = input;

      try {
        const results = await db.query.subreddit.findMany({
          where: ({ name }, { like }) => like(name, `${q}%`),
          limit: 5,
        });

        return results;
      } catch (error) {
        if (error instanceof TRPCError) throw error;

        console.error("searchCommunity(): unexpected error:", error);

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Could not get the posts at this time, please try again later.",
        });
      }
    }),
});
