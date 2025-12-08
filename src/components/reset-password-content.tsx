import { ResetPasswordForm } from "@/components/reset-password-form";

interface ResetPasswordContentProps {
  searchParams: Promise<{ token: string }>;
}

export async function ResetPasswordContent({
  searchParams,
}: ResetPasswordContentProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <div role="alert" className="text-red-600 flex justify-center">
        Token is missing.
      </div>
    );
  }

  return <ResetPasswordForm token={token} />;
}
