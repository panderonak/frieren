"use client";

import { Plus, Shield, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { auth } from "@/lib/auth";
import { linkSocial, unlinkAccount } from "@/lib/auth-client";
import {
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
  SUPPORTED_OAUTH_PROVIDERS,
  type SupportedOAuthProvider,
} from "@/lib/oauth-provider-details";
import { Spinner } from "../ui/spinner";

type Account = Awaited<ReturnType<typeof auth.api.listUserAccounts>>[number];

interface AccountLinkingProps {
  currentAccounts: Account[];
}

export function AccountLinking({ currentAccounts }: AccountLinkingProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Linked Accounts</CardTitle>
          <CardDescription>
            Connect other services to your account for easier login
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="space-y-2">
              {currentAccounts.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-secondary-muted">
                    No linked accounts found
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {currentAccounts.map((account) => (
                    <AccountCard
                      key={account.id}
                      provider={account.providerId}
                      account={account}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Available Integrations</CardTitle>
          <CardDescription>
            Link additional accounts for seamless authentication
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="grid gap-3">
              {SUPPORTED_OAUTH_PROVIDERS.filter(
                (provider) =>
                  !currentAccounts.find((acc) => acc.providerId === provider),
              ).map((provider) => (
                <AccountCard key={provider} provider={provider} />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface AccountCardProps {
  provider: string;
  account?: Account;
}

function AccountCard({ provider, account }: AccountCardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const providerDetails = SUPPORTED_OAUTH_PROVIDER_DETAILS[
    provider as SupportedOAuthProvider
  ] ?? {
    name: provider,
    Icon: Shield,
  };

  async function handleLinkAccount() {
    setIsLoading(true);
    try {
      await linkSocial({
        provider,
        callbackURL: "/dashboard",
      });
    } catch (error) {
      setIsLoading(false);
      console.error("Error linking account:", error);
    }
  }

  async function handleUnlinkAccount() {
    if (account == null) {
      return;
    }

    setIsLoading(true);
    try {
      await unlinkAccount(
        {
          accountId: account.accountId,
          providerId: provider,
        },
        {
          onSuccess: () => {
            router.refresh();
          },
        },
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {<providerDetails.Icon className="size-4" />}
            <div>
              <p className="font-medium">{providerDetails.name}</p>
              {account == null ? (
                <p className="text-sm text-muted-foreground">
                  Connect your {providerDetails.name} account for easier sign-in
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Linked on {new Date(account.createdAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
          {account == null ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleLinkAccount}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Spinner />
                  Linking...
                </>
              ) : (
                <>
                  <Plus className="size-4" />
                  Link
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleUnlinkAccount}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Spinner />
                  Unlinking...
                </>
              ) : (
                <>
                  <Trash2 className="size-4 mr-0.5" />
                  Unlink
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
