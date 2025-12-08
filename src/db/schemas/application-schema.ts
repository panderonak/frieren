import type { InferSelectModel } from "drizzle-orm";
import {
  type AnyPgColumn,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "@/db/schema";

// Subreddit table
export const subreddit = pgTable(
  "subreddit",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    creatorId: text("creator_id").references(() => user.id),
    created_at: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdateFn(() => new Date()),
  },
  (subreddit) => [uniqueIndex("name_idx").on(subreddit.name)],
);

// Subscription table (composite primary key)
export const subscription = pgTable(
  "subscription",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    subredditId: uuid("subreddit_id")
      .notNull()
      .references(() => subreddit.id, { onDelete: "cascade" }),
  },
  (subscription) => [
    primaryKey({ columns: [subscription.userId, subscription.subredditId] }),
  ],
);

export type EditorContent = {
  type: "doc";
  content?: Array<{
    type: string;
    attrs?: Record<string, any>;
    content?: any[];
    marks?: any[];
    text?: string;
  }>;
};

// Post table
export const post = pgTable("post", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  // content: jsonb('content'),
  content: jsonb("content").$type<EditorContent>().notNull(),
  authorId: text("author_id")
    .notNull()
    .references(() => user.id),
  subredditId: uuid("subreddit_id")
    .notNull()
    .references(() => subreddit.id, { onDelete: "cascade" }),
  created_at: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdateFn(() => new Date()),
});

// Comment table
export const comment = pgTable("comment", {
  id: uuid("id").primaryKey().defaultRandom(),
  text: text("text").notNull(),
  authorId: text("author_id")
    .notNull()
    .references(() => user.id),
  postId: uuid("post_id")
    .notNull()
    .references(() => post.id, { onDelete: "cascade" }),
  replyToId: uuid("reply_to_id").references((): AnyPgColumn => comment.id, {
    onDelete: "cascade",
  }),
  created_at: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdateFn(() => new Date()),
});

// Enum for vote types
export const voteTypeEnum = pgEnum("vote_type", ["UP", "DOWN"]);

// Vote table (composite primary key)
export const vote = pgTable(
  "vote",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    postId: uuid("post_id")
      .notNull()
      .references(() => post.id, { onDelete: "cascade" }),
    type: voteTypeEnum("type").notNull(),
  },
  (vote) => [primaryKey({ columns: [vote.userId, vote.postId] })],
);

// CommentVote table (composite primary key)
export const commentVote = pgTable(
  "comment_vote",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    commentId: uuid("comment_id")
      .notNull()
      .references(() => comment.id, { onDelete: "cascade" }),
    type: voteTypeEnum("type").notNull(),
  },
  (commentVote) => [
    primaryKey({ columns: [commentVote.userId, commentVote.commentId] }),
  ],
);

// Relations

export type Post = InferSelectModel<typeof post>;
export type Subreddit = InferSelectModel<typeof subreddit>;
export type User = InferSelectModel<typeof user>;
export type Vote = InferSelectModel<typeof vote>;
export type Comment = InferSelectModel<typeof comment>;
export type CommentVote = InferSelectModel<typeof commentVote>;
