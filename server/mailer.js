import nodemailer from 'nodemailer';
import { config, LOCKED_ADMIN_EMAIL } from './config.js';

export class EmailConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EmailConfigError';
    this.statusCode = 503;
  }
}

export async function sendAdminOtpEmail({ to, otp, expiresInMinutes = 10 }) {
  const normalizedTarget = String(to || '').trim().toLowerCase();
  if (normalizedTarget !== config.adminEmail && normalizedTarget !== LOCKED_ADMIN_EMAIL) {
    const err = new Error('Unauthorized recovery target.');
    err.statusCode = 403;
    throw err;
  }

  const subject = 'Portfolio Admin Password Recovery — 6-Digit OTP';
  const text = [
    'Chandra Mouli K A — Portfolio Admin Recovery',
    '',
    `Your 6-digit verification code is: ${otp}`,
    '',
    `This code expires in ${expiresInMinutes} minutes. If you did not request a password reset, you can safely ignore this email.`,
  ].join('\n');

  const html = `
    <div style="font-family: Inter, system-ui, -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff; color: #0f172a;">
      <p style="font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #1d4ed8; margin: 0 0 8px;">Portfolio Admin Security</p>
      <h2 style="font-size: 20px; margin: 0 0 12px;">Password Recovery Code</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px;">
        Use the 6-digit verification code below to reset your <code>/admin</code> dashboard password. This code expires in ${expiresInMinutes} minutes.
      </p>
      <div style="font-family: 'JetBrains Mono', monospace; font-size: 28px; font-weight: 700; letter-spacing: 0.25em; text-align: center; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; color: #0f172a;">
        ${otp}
      </div>
      <p style="font-size: 12px; color: #64748b; margin: 20px 0 0;">
        Locked exclusively to ${normalizedTarget}. If you did not initiate this request, ignore this message.
      </p>
    </div>
  `;

  if (config.gmailAppPassword) {
    const transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpSecure,
      auth: {
        user: config.gmailUser,
        pass: config.gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Admin" <${config.gmailUser}>`,
      to: normalizedTarget,
      subject,
      text,
      html,
    });
    return { provider: 'gmail-smtp' };
  }

  if (config.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.resendFrom,
        to: [normalizedTarget],
        subject,
        text,
        html,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`Resend API error (${res.status}): ${detail}`);
    }
    return { provider: 'resend' };
  }

  throw new EmailConfigError(
    'Email delivery is not configured yet. Set GMAIL_APP_PASSWORD (for Gmail SMTP) or RESEND_API_KEY in .env to send OTP codes to lathish2020m@gmail.com.'
  );
}
