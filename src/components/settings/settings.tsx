import { Key, LinkIcon, Shield, Trash2, UserIcon } from "lucide-react";
import { unauthorized } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { AccountsTab } from "@/components/settings/accounts-tab";
import { EmailVerificationAlert } from "@/components/settings/email-verification-alert";
import { LinkedAccountsTab } from "@/components/settings/linked-accounts-tab";
import { ProfileInformation } from "@/components/settings/profile-information";
import { ProfileTab } from "@/components/settings/profile-tab";
import { SecurityTab } from "@/components/settings/security-tab";
import { SessionsTab } from "@/components/settings/sessions-tab";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getServerSession } from "@/lib/get-session";

export async function Settings() {
  const session = await getServerSession();
  const user = session?.user;

  if (!user) unauthorized();

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="text-muted-foreground">
            Welcome back! Here&apos;s your account overview.
          </p>
        </div>

        {!user.emailVerified && <EmailVerificationAlert />}

        <ProfileInformation user={user} />

        <Tabs className="space-y-2" defaultValue="profile">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="profile">
              <UserIcon />
              <span className="max-sm:hidden">Profile</span>
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield />
              <span className="max-sm:hidden">Security</span>
            </TabsTrigger>
            <TabsTrigger value="sessions">
              <Key />
              <span className="max-sm:hidden">Sessions</span>
            </TabsTrigger>
            <TabsTrigger value="accounts">
              <LinkIcon />
              <span className="max-sm:hidden">Accounts</span>
            </TabsTrigger>
            <TabsTrigger value="danger">
              <Trash2 />
              <span className="max-sm:hidden">Danger</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <ProfileTab user={user} />
          </TabsContent>

          <TabsContent value="security">
            <LoadingSuspense>
              <SecurityTab
                email={session.user.email}
                isTwoFactorEnabled={session.user.twoFactorEnabled ?? false}
              />
            </LoadingSuspense>
          </TabsContent>

          <TabsContent value="sessions">
            <LoadingSuspense>
              <SessionsTab currentSessionToken={session.session.token} />
            </LoadingSuspense>
          </TabsContent>

          <TabsContent value="accounts">
            <LoadingSuspense>
              <LinkedAccountsTab />
            </LoadingSuspense>
          </TabsContent>

          <TabsContent value="danger">
            <AccountsTab />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

function LoadingSuspense({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Spinner />}>{children}</Suspense>;
}
