import { Lock } from "lucide-react";
import { headers } from "next/headers";
import { ChangePasswordForm } from "@/components/settings/change-password-form";
import { PasskeyManagement } from "@/components/settings/passkey-management";
import { SetPasswordButton } from "@/components/settings/set-password-button";
import { TwoFactorAuth } from "@/components/settings/two-factor-auth";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";

interface SecurityTabProps {
  email: string;
  isTwoFactorEnabled: boolean;
}

export async function SecurityTab({
  email,
  isTwoFactorEnabled,
}: SecurityTabProps) {
  const [passkeys, accounts] = await Promise.all([
    auth.api.listPasskeys({ headers: await headers() }),
    auth.api.listUserAccounts({ headers: await headers() }),
  ]);

  const hasPasswordAccount = accounts.some(
    (account) => account.providerId === "credential",
  );

  return (
    <div className="space-y-6">
      {hasPasswordAccount ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="size-5" />
              <div>
                <CardTitle>Password</CardTitle>
                <CardDescription>Manage your password settings</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Set Password</CardTitle>
            <CardDescription>
              We will send you a password reset email to set up a password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SetPasswordButton email={email} />
          </CardContent>
        </Card>
      )}
      {hasPasswordAccount && (
        <Card>
          <CardHeader className="flex items-center justify-between gap-2">
            <CardTitle>Two-Factor Authentication</CardTitle>
            <Badge variant={isTwoFactorEnabled ? "default" : "secondary"}>
              {isTwoFactorEnabled ? "Enabled" : "Disabled"}
            </Badge>
          </CardHeader>
          <CardContent>
            <TwoFactorAuth isEnabled={isTwoFactorEnabled} />
          </CardContent>
        </Card>
      )}

      <PasskeyManagement passkeys={passkeys} />
    </div>
  );
}
