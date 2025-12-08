import { findIp } from "@arcjet/ip";
import arcjet, {
  type BotOptions,
  detectBot,
  type EmailOptions,
  protectSignup,
  type SlidingWindowRateLimitOptions,
  shield,
  slidingWindow,
} from "@arcjet/next";
import { trpcServer } from "@hono/trpc-server";
import type { Context } from "hono";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { etag } from "hono/etag";
import { auth } from "@/lib/auth";
import { commentRouter } from "@/server/routers/comment-router";
import { subredditRouter } from "@/server/routers/subreddit-router";
import { publicProcedure, t } from "@/server/trpc";

// ============================================
// ArcJet Configuration
// ============================================
const aj = arcjet({
  key: process.env.ARCJET_API_KEY!,
  characteristics: ["userIdOrIp"],
  rules: [shield({ mode: "LIVE" })],
});

const botSettings = {
  mode: "LIVE",
  allow: ["STRIPE_WEBHOOK"],
} satisfies BotOptions;

const trpcBotSettings = {
  mode: "LIVE",
  allow: [],
} satisfies BotOptions;

const restrictiveRateLimitSettings = {
  mode: "LIVE",
  max: 10,
  interval: "10m",
} satisfies SlidingWindowRateLimitOptions<[]>;

const laxRateLimitSettings = {
  mode: "LIVE",
  max: 60,
  interval: "1m",
} satisfies SlidingWindowRateLimitOptions<[]>;

const emailSettings = {
  mode: "LIVE",
  block: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
} satisfies EmailOptions;

// ============================================
// Helper Functions
// ============================================

async function parseRequestBody(
  request: Request,
): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") || "";
  const hasJsonBody = contentType.includes("application/json");
  const methodsWithBody = ["POST", "PUT", "PATCH"];

  // Early return if request shouldn't have a body
  if (!methodsWithBody.includes(request.method) || !hasJsonBody) {
    return {};
  }

  try {
    return await request.clone().json();
  } catch (error) {
    console.warn("Failed to parse JSON body:", error);
    return {};
  }
}

/**
 * Check request against ArcJet protection rules
 */
async function checkArcjet(request: Request) {
  const body = await parseRequestBody(request);

  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const userIdOrIp = (session?.user.id ?? findIp(request)) || "127.0.0.1";

  // Sign-up specific protection
  if (request.url.includes("/auth/sign-up")) {
    if (
      body &&
      typeof body === "object" &&
      "email" in body &&
      typeof body.email === "string"
    ) {
      return aj
        .withRule(
          protectSignup({
            email: emailSettings,
            bots: botSettings,
            rateLimit: restrictiveRateLimitSettings,
          }),
        )
        .protect(request, { email: body.email, userIdOrIp });
    } else {
      return aj
        .withRule(detectBot(botSettings))
        .withRule(slidingWindow(restrictiveRateLimitSettings))
        .protect(request, { userIdOrIp });
    }
  }

  // Default protection for other auth routes
  return aj
    .withRule(detectBot(botSettings))
    .withRule(slidingWindow(laxRateLimitSettings))
    .protect(request, { userIdOrIp });
}

/**
 * Handle ArcJet decision and return appropriate response
 */
function handleArcjetDecision(c: Context, decision: any) {
  if (decision.reason.isRateLimit()) {
    return c.json({ error: "Too Many Requests" }, 429);
  }

  if (decision.reason.isEmail()) {
    let message: string;

    if (decision.reason.emailTypes.includes("INVALID")) {
      message = "Email address format is invalid.";
    } else if (decision.reason.emailTypes.includes("DISPOSABLE")) {
      message = "Disposable email addresses are not allowed.";
    } else if (decision.reason.emailTypes.includes("NO_MX_RECORDS")) {
      message = "Email domain is not valid.";
    } else {
      message = "Invalid email.";
    }

    return c.json({ message }, 400);
  }

  return c.json({ error: "Forbidden" }, 403);
}

// ============================================
// tRPC Configuration
// ============================================
export const appRouter = t.router({
  ping: publicProcedure.query(() => ({
    message: "pong",
    timestamp: new Date().toISOString(),
  })),
  subreddit: subredditRouter,
  comment: commentRouter,
});

export type AppRouter = typeof appRouter;

// ============================================
// Hono App Setup
// ============================================
const app = new Hono().basePath("/api");

app.use(
  "*",
  etag({
    weak: true, // default: false (use weak ETags)
  }),
);

// Global CORS middleware
app.use(
  "*",
  cors({
    origin: [process.env.NEXT_PUBLIC_APP_URL ?? ""],
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["POST", "GET", "OPTIONS", "PUT", "PATCH", "DELETE"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/health", (c) => {
  return c.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    message: "API is working!",
  });
});

// ============================================
// Better Auth Routes
// ============================================

// GET /auth/* - No protection needed for OAuth callbacks, email verification
app.get("/auth/*", async (c) => {
  return auth.handler(c.req.raw);
});

// POST /auth/* - Protected with ArcJet
app.post("/auth/*", async (c) => {
  // Skip protection for OAuth callbacks
  if (c.req.path.includes("/callback/")) {
    return auth.handler(c.req.raw);
  }

  const decision = await checkArcjet(c.req.raw);

  if (decision.isDenied()) {
    return handleArcjetDecision(c, decision);
  }

  return auth.handler(c.req.raw);
});

// ============================================
// tRPC Routes
// ============================================

// tRPC protection middleware
app.use("/trpc/*", async (c, next) => {
  const request = c.req.raw;
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  const userIdOrIp = (session?.user.id ?? findIp(request)) || "127.0.0.1";

  const decision = await aj
    .withRule(detectBot(trpcBotSettings))
    .withRule(slidingWindow(laxRateLimitSettings))
    .protect(request, { userIdOrIp });

  if (decision.isDenied()) {
    return handleArcjetDecision(c, decision);
  }

  await next();
});

// tRPC handler
app.use(
  "/trpc/*",
  trpcServer({
    endpoint: "/api/trpc",
    router: appRouter,
    createContext: (_, c) => ({
      env: {
        DATABASE_URL: process.env.DATABASE_URL || "",
      },
      c,
    }),
    onError: ({ error, path }) => {
      console.error(`tRPC Error on ${path}:`, error);
      if (error.code === "INTERNAL_SERVER_ERROR") {
        console.error("Internal error:", error.cause);
      }
    },
  }),
);

export default app;
