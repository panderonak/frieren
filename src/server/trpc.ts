import { neon } from "@neondatabase/serverless";
import { initTRPC, TRPCError } from "@trpc/server";
import { drizzle } from "drizzle-orm/neon-http";
import type { Context } from "hono";
import { env } from "hono/adapter";
import superjson from "superjson";
import * as schema from "@/db/schema";
import { auth } from "@/lib/auth";

interface Env {
  Bindings: {
    DATABASE_URL: string;
  };
}

type TRPCContext = {
  env: Env["Bindings"];
  c: Context;
};

export const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
});

const databaseMiddleware = t.middleware(async ({ ctx, next }) => {
  try {
    const { DATABASE_URL } = env(ctx.c);

    if (!DATABASE_URL) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database URL not configured",
      });
    }

    const sql = neon(DATABASE_URL);
    const db = drizzle(sql, { schema });

    return await next({
      ctx: {
        ...ctx,
        db,
      },
    });
  } catch (error) {
    console.error("Database middleware error:", error);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Database connection failed",
    });
  }
});

type DatabaseContext = TRPCContext & {
  db: ReturnType<typeof drizzle<typeof schema>>;
};

// Better Auth authentication middleware
const authenticationMiddleware = t.middleware(async ({ ctx, next }) => {
  const { db } = ctx as DatabaseContext;

  try {
    // Get session from Better Auth using request headers
    const session = await auth.api.getSession({
      headers: ctx.c.req.raw.headers,
    });

    // Check if user is authenticated
    if (!session?.user || !session?.session) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Unauthorized",
      });
    }

    // Find user in database using Better Auth user ID
    const user = await db.query.user.findFirst({
      where: ({ id }, { eq }) => eq(id, session.user.id),
    });

    if (!user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Unauthorized",
      });
    }

    return next({
      ctx: {
        ...ctx,
        user,
        // session: session.session,
      },
    });
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    console.error("Authentication middleware error:", error);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Authentication failed",
    });
  }
});

export const publicProcedure = t.procedure.use(databaseMiddleware);
export const privateProcedure = publicProcedure.use(authenticationMiddleware);
