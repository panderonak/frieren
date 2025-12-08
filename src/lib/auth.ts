import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins/two-factor";
import { MagicLinkEmail } from "@/components/magic-link-email";
import { WelcomeEmail } from "@/components/welcome-email";
import { db } from "@/db/db";
import { sendEmail } from "@/lib/email";
import { passwordSchema } from "@/lib/validators/validation";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  user: {
    additionalFields: {
      username: {
        type: "string",
        unique: true,
      },
    },
    changeEmail: {
      enabled: true,
      async sendChangeEmailVerification({ url, newEmail }) {
        await sendEmail({
          to: newEmail,
          subject: "Verify Your Email",
          template: MagicLinkEmail({ magicLink: url }),
        });
      },
    },
    deleteUser: {
      enabled: true,
      async sendDeleteAccountVerification({ url, user }) {
        await sendEmail({
          to: user.email,
          subject: "Confirm to delete your account",
          template: MagicLinkEmail({ magicLink: url }),
        });
      },
    },
  },

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60,
    },
  },

  plugins: [nextCookies(), twoFactor(), passkey()],

  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Reset Your Password",
        template: MagicLinkEmail({ magicLink: url }),
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    async sendVerificationEmail({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Verify Your Email",
        template: MagicLinkEmail({ magicLink: url }),
      });
    },
  },

  socialProviders: {
    github: {
      prompt: "select_account",
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
    google: {
      prompt: "select_account",
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (
        ctx.path === "/sign-up/email" ||
        ctx.path === "/reset-password" ||
        ctx.path === "/change-password"
      ) {
        const password = ctx.body.password || ctx.body.newPassword;
        const { error } = passwordSchema.safeParse(password);
        if (error) {
          throw new APIError("BAD_REQUEST", {
            message: "Password not strong enough",
          });
        }
      }
    }),

    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path.startsWith("/sign-up")) {
        const user = ctx.context.newSession?.user ?? {
          name: ctx.body.name,
          email: ctx.body.email,
        };

        if (user != null) {
          await sendEmail({
            to: user.email,
            subject: "Welcome to Frieren",
            template: WelcomeEmail({ name: user.name }),
          });
        }
      }
    }),
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
