// import { auth } from '@/lib/auth'; // path to your auth file
// import { toNextJsHandler } from 'better-auth/next-js';

// // export const { POST, GET } = toNextJsHandler(auth);

// const authHandlers = toNextJsHandler(auth);

// export const { GET } = authHandlers;

// export async function POST(request: Request) {
//   return authHandlers.POST(request);
// }
// import { auth } from '@/lib/auth';
// import app from '@/server';
// import { serve } from '@hono/node-server';

// export const runtime = 'edge';

// app.on(['POST', 'GET'], '/api/auth/*', (c) => {
//   return auth.handler(c.req.raw);
// });

// serve(app);

import { handle } from "hono/vercel";
import app from "@/server/";

// Edge runtime for Better Auth - requires adapter
// export const runtime = 'edge';

// Export handlers for Next.js
export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
export const PATCH = handle(app);
