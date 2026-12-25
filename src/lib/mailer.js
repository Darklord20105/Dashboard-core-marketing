import 'server-only';

/** @param {{ to: string, subject: string, html: string, text?: string, replyTo?: string }} options */
export async function sendEmail({ to, subject, html, text, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey?.trim()) {
    throw new Error('Email delivery is not configured. Set RESEND_API_KEY.');
  }

  const from = process.env.SMTP_FROM || 'Dashboard-core <onboarding@resend.dev>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      html,
      ...(text ? { text } : {}),
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Resend API error: ${errorText}`);
  }

  return res.json();
}
