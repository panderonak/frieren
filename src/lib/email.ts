import type { ReactElement } from "react";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendEmailValues {
  to: string;
  subject: string;
  template: ReactElement;
}

export async function sendEmail({ subject, template, to }: SendEmailValues) {
  await resend.emails.send({
    from: "onboarding@resend.dev",
    to,
    subject,
    react: template,
  });
}
