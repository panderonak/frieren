import { passkeyClient } from "@better-auth/passkey/client";
import {
  inferAdditionalFields,
  twoFactorClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "@/lib/auth";

export const {
  signIn,
  signUp,
  useSession,
  signOut,
  requestPasswordReset,
  sendVerificationEmail,
  resetPassword,
  updateUser,
  changeEmail,
  deleteUser,
  changePassword,
  revokeOtherSessions,
  revokeSession,
  linkSocial,
  unlinkAccount,
  twoFactor,
  passkey,
} = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(),
    twoFactorClient({
      onTwoFactorRedirect: () => {
        window.location.href = "/2fa";
      },
    }),
    passkeyClient(),
  ],
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});
