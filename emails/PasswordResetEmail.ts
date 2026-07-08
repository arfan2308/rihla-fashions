import { emailWrapper } from "./layouts/EmailLayout";

interface PasswordResetEmailProps {
  userName: string;
  resetUrl: string;
}

export function renderPasswordResetEmail({
  userName,
  resetUrl,
}: PasswordResetEmailProps): string {
  const content = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:600;">Reset Your Password</h2>
    <p style="margin:0 0 24px;color:#4b5563;font-size:15px;">Hi ${userName},</p>
    <p style="margin:0 0 24px;color:#4b5563;font-size:15px;">
      We received a request to reset the password for your Rihla Fashion account.
      Click the button below to create a new password. This link expires in <strong>1 hour</strong>.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
      <tr>
        <td align="center">
          <a href="${resetUrl}" 
             style="display:inline-block;background-color:#c0392b;color:#ffffff;padding:14px 32px;border-radius:6px;font-size:15px;font-weight:600;text-decoration:none;letter-spacing:0.5px;">
            Reset Password
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 8px;color:#4b5563;font-size:14px;">
      If the button doesn't work, copy and paste this link into your browser:
    </p>
    <p style="margin:0 0 24px;word-break:break-all;">
      <a href="${resetUrl}" style="color:#c0392b;font-size:13px;">${resetUrl}</a>
    </p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
    <p style="margin:0;color:#9ca3af;font-size:13px;">
      If you didn't request a password reset, you can safely ignore this email.
      Your password will not be changed.
    </p>
  `;

  return emailWrapper(content, "Reset your Rihla Fashion account password");
}
