import { headers } from "next/headers";
import { AccountLinking } from "@/components/settings/account-linking";
import { auth } from "@/lib/auth";

export async function LinkedAccountsTab() {
  const accounts = await auth.api.listUserAccounts({
    headers: await headers(),
  });

  const nonCredentialAccounts = accounts.filter(
    (account) => account.providerId !== "credential",
  );

  return <AccountLinking currentAccounts={nonCredentialAccounts} />;
}
