"use client";

import type { Session } from "better-auth";
import { Loader, Monitor, Smartphone, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UAParser } from "ua-parser-js";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { revokeOtherSessions, revokeSession } from "@/lib/auth-client";

interface SessionManagementProps {
  sessions: Session[];
  currentSessionToken: string;
}

export function SessionManagement({
  currentSessionToken,
  sessions,
}: SessionManagementProps) {
  const router = useRouter();
  const [isRevokingAll, setIsRevokingAll] = useState(false);

  const otherSessions = sessions.filter(
    (session) => session.token !== currentSessionToken,
  );
  const currentSession = sessions.find(
    (session) => session.token === currentSessionToken,
  );

  async function handleRevokeSessions() {
    setIsRevokingAll(true);
    try {
      await revokeOtherSessions(undefined, {
        onSuccess: () => router.refresh(),
      });
    } finally {
      setIsRevokingAll(false);
    }
  }

  return (
    <div className="space-y-6">
      {currentSession && (
        <SessionCard session={currentSession} isCurrentSession />
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Other Active Sessions</h3>
          {otherSessions.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleRevokeSessions}
              disabled={isRevokingAll}
            >
              {isRevokingAll ? (
                <Loader className="animate-spin size-4" />
              ) : (
                "Revoke Other Sessions"
              )}
            </Button>
          )}
        </div>

        {otherSessions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No other active sessions
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {otherSessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface SessionCardProps {
  session: Session;
  isCurrentSession?: boolean;
}

function SessionCard({ session, isCurrentSession }: SessionCardProps) {
  const router = useRouter();
  const [isRevoking, setIsRevoking] = useState(false);
  const userAgentInfo = session.userAgent ? UAParser(session.userAgent) : null;

  function getBrowserInformation() {
    if (userAgentInfo == null) return "Unknown Device";
    if (userAgentInfo.browser.name == null && userAgentInfo.os.name == null) {
      return "Unknown Device";
    }

    if (userAgentInfo.browser.name == null) return userAgentInfo.os.name;
    if (userAgentInfo.os.name == null) return userAgentInfo.browser.name;

    return `${userAgentInfo.browser.name}, ${userAgentInfo.os.name}`;
  }

  function formatDate(date: Date) {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  }

  async function handleRevokeSession() {
    setIsRevoking(true);
    try {
      await revokeSession(
        { token: session.token },
        {
          onSuccess: () => router.refresh(),
        },
      );
    } finally {
      setIsRevoking(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex justify-between">
        <CardTitle>{getBrowserInformation()}</CardTitle>
        {isCurrentSession && <Badge>Current Session</Badge>}
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {userAgentInfo?.device.type === "mobile" ? (
              <Smartphone />
            ) : (
              <Monitor />
            )}
            <div>
              <p className="text-sm text-muted-foreground">
                Created: {formatDate(session.createdAt)}
              </p>
              <p className="text-sm text-muted-foreground">
                Expires: {formatDate(session.expiresAt)}
              </p>
            </div>
          </div>
          {!isCurrentSession && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleRevokeSession}
              disabled={isRevoking}
            >
              {isRevoking ? (
                <Loader className="animate-spin size-4" />
              ) : (
                <Trash2 />
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
