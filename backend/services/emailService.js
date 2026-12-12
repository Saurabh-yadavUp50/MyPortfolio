import { createSmtpTransporter } from '../config/email.js';
import Settings from '../models/Settings.js';

export async function sendContactNotification({ name, email, subject, message }) {
  const settings = await Settings.findOne().lean();
  const recipient = settings?.contactEmail || process.env.ADMIN_EMAIL;

  if (!recipient) {
    return { sent: false, reason: 'No recipient email configured.' };
  }

  const emailSubject = `[Saurabh Portfolio] New Contact: ${subject}`;
  const textBody = [
    'You received a new contact message from your portfolio website.',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    '',
    'Message:',
    message,
  ].join('\n');

  // Option 1: Resend API via EMAIL_PROVIDER_API_KEY
  if (process.env.EMAIL_PROVIDER_API_KEY) {
    const fromEmail = process.env.EMAIL_FROM || 'Portfolio Contact <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.EMAIL_PROVIDER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipient],
        reply_to: email,
        subject: emailSubject,
        text: textBody,
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Email provider error: ${details}`);
    }

    return { sent: true, provider: 'resend' };
  }

  // Option 2: SMTP via Nodemailer
  const transporter = createSmtpTransporter();
  if (transporter) {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to: recipient,
      replyTo: email,
      subject: emailSubject,
      text: textBody,
    });
    return { sent: true, provider: 'smtp' };
  }

  return { sent: false, reason: 'Email provider credentials not configured yet.' };
}
