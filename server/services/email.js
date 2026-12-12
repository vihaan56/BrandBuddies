export async function sendAccountSecurityEmail({ to, subject, text }) {
  const resendKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL || process.env.CONTACT_WEBHOOK_URL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Brand Buddies Security <onboarding@resend.dev>';

  if (resendKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          subject,
          text,
        }),
      });
      if (response.ok) {
        return { delivered: true, channel: 'resend' };
      }
      return { delivered: false, channel: 'resend' };
    } catch {
      return { delivered: false, channel: 'resend' };
    }
  }

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'brand-buddies-security',
          to,
          subject,
          text,
        }),
      });
      if (response.ok) {
        return { delivered: true, channel: 'webhook' };
      }
      return { delivered: false, channel: 'webhook' };
    } catch {
      return { delivered: false, channel: 'webhook' };
    }
  }

  return { delivered: false, channel: 'none' };
}
