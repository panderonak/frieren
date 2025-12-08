import { relations } from "drizzle-orm";
import {
  comment,
  commentVote,
  post,
  subreddit,
  subscription,
  vote,
} from "@/db/schemas/application-schema";
import { user } from "@/db/schemas/auth-schema";

export const userRelations = relations(user, ({ many }) => ({
  createdSubreddits: many(subreddit),
  subscriptions: many(subscription),
  posts: many(post),
  comments: many(comment),
  votes: many(vote),
  commentVotes: many(commentVote),
}));

export const subredditRelations = relations(subreddit, ({ one, many }) => ({
  creator: one(user, {
    fields: [subreddit.creatorId],
    references: [user.id],
  }),
  posts: many(post),
  subscribers: many(subscription),
}));

export const subscriptionRelations = relations(subscription, ({ one }) => ({
  user: one(user, {
    fields: [subscription.userId],
    references: [user.id],
  }),
  subreddit: one(subreddit, {
    fields: [subscription.subredditId],
    references: [subreddit.id],
  }),
}));

export const postRelations = relations(post, ({ one, many }) => ({
  author: one(user, {
    fields: [post.authorId],
    references: [user.id],
  }),
  subreddit: one(subreddit, {
    fields: [post.subredditId],
    references: [subreddit.id],
  }),
  comments: many(comment),
  votes: many(vote),
}));

export const commentRelations = relations(comment, ({ one, many }) => ({
  replyTo: one(comment, {
    fields: [comment.replyToId],
    references: [comment.id],
    relationName: "ReplyTo",
  }),
  replies: many(comment, {
    relationName: "ReplyTo",
  }),
  author: one(user, {
    fields: [comment.authorId],
    references: [user.id],
  }),
  post: one(post, {
    fields: [comment.postId],
    references: [post.id],
  }),
  votes: many(commentVote),
}));

export const voteRelations = relations(vote, ({ one }) => ({
  user: one(user, {
    fields: [vote.userId],
    references: [user.id],
  }),
  post: one(post, {
    fields: [vote.postId],
    references: [post.id],
  }),
}));

export const commentVoteRelations = relations(commentVote, ({ one }) => ({
  user: one(user, {
    fields: [commentVote.userId],
    references: [user.id],
  }),
  comment: one(comment, {
    fields: [commentVote.commentId],
    references: [comment.id],
  }),
}));
