import { unauthorized } from "next/navigation";
import { BackupCodeTab } from "@/components/settings/backup-code-tab";
import { TotpForm } from "@/components/settings/totp-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getServerSession } from "@/lib/get-session";

export async function TwoFactorContent() {
  const session = await getServerSession();
  const user = session?.user;

  if (!user) unauthorized();

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">
          Two-Factor Authentication
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="totp">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="totp">Authenticator</TabsTrigger>
            <TabsTrigger value="backup">Backup Code</TabsTrigger>
          </TabsList>

          <TabsContent value="totp">
            <TotpForm />
          </TabsContent>

          <TabsContent value="backup">
            <BackupCodeTab />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
