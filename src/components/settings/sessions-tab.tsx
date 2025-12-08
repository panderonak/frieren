import { headers } from "next/headers";
import { SessionManagement } from "@/components/settings/session-management";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";

interface SessionsTabProps {
  currentSessionToken: string;
}

export async function SessionsTab({ currentSessionToken }: SessionsTabProps) {
  const sessions = await auth.api.listSessions({ headers: await headers() });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Sessions</CardTitle>
        <CardDescription>
          Manage your active sessions and sign out from other devices
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SessionManagement
          sessions={sessions}
          currentSessionToken={currentSessionToken}
        />
      </CardContent>
    </Card>
  );
}
