// Vercel Serverless Function: POST /api/contact
// Requires RESEND_API_KEY or CONTACT_WEBHOOK_URL in environment variables.
// Returns 503 with { configured: false } when no delivery backend is configured.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitize(value, maxLen = 2000) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'Missing request payload.' });
  }

  // Honeypot spam check (must remain empty)
  if (body.website && String(body.website).trim() !== '') {
    return res.status(400).json({ ok: false, error: 'Spam protection triggered.' });
  }

  // Minimum form fill time check (bots submit in < 1200ms)
  const startedAt = Number(body.formStartedAt || 0);
  if (startedAt && Date.now() - startedAt < 1200) {
    return res.status(400).json({ ok: false, error: 'Submission too fast. Please try again.' });
  }

  const fullName = sanitize(body.fullName, 120);
  const businessName = sanitize(body.businessName, 140);
  const email = sanitize(body.email, 160);
  const phone = sanitize(body.phone, 40);
  const service = sanitize(body.service, 100);
  const budget = sanitize(body.budget, 80);
  const description = sanitize(body.description, 3000);

  if (!fullName || !email || !EMAIL_REGEX.test(email) || !service || !description || description.length < 15) {
    return res.status(422).json({
      ok: false,
      error: 'Please complete all required fields with a valid email and project description.',
    });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  const toEmail = process.env.CONTACT_TO_EMAIL || 'hello.brandbuddies@gmail.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Brand Buddies <onboarding@resend.dev>';

  if (!resendKey && !webhookUrl) {
    return res.status(503).json({
      ok: false,
      configured: false,
      error:
        'Enquiry delivery backend is not configured yet. Please set RESEND_API_KEY or CONTACT_WEBHOOK_URL in your Vercel environment variables, or email hello.brandbuddies@gmail.com directly.',
    });
  }

  try {
    if (resendKey) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `New Project Enquiry: ${businessName || fullName} — ${service}`,
          text: [
            `Full Name: ${fullName}`,
            `Business Name: ${businessName || 'Not specified'}`,
            `Email: ${email}`,
            `Phone: ${phone || 'Not specified'}`,
            `Service Required: ${service}`,
            `Approximate Budget: ${budget || 'Not specified'}`,
            '',
            'Project Description:',
            description,
          ].join('\n'),
        }),
      });

      if (!response.ok) {
        const errPayload = await response.text();
        return res.status(502).json({
          ok: false,
          error: `Email delivery provider returned an error (${response.status}).`,
          detail: errPayload.slice(0, 200),
        });
      }
    } else if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'brand-buddies-contact',
          submittedAt: new Date().toISOString(),
          fullName,
          businessName,
          email,
          phone,
          service,
          budget,
          description,
        }),
      });

      if (!response.ok) {
        return res.status(502).json({
          ok: false,
          error: `Configured webhook rejected the enquiry (${response.status}).`,
        });
      }
    }

    return res.status(200).json({
      ok: true,
      message: 'Your project enquiry has been delivered to Brand Buddies. We will respond within two business days.',
    });
  } catch {
    return res.status(500).json({
      ok: false,
      error: 'Unable to reach the configured email delivery service. Please email hello.brandbuddies@gmail.com directly.',
    });
  }
}
