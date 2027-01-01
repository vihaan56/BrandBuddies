import { deliverEnquiry } from '../server/services/agencyDelivery.js';
import { getDatabase } from '../server/db/index.js';
import { addEnquiry } from '../server/routes/studio.js';
import { offers } from '../shared/studio.js';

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
  const site = sanitize(body.site, 350);
  if (service === offers.audit && !/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(site)) {
    return res
      .status(422)
      .json({ ok: false, error: 'Include a website address beginning with https:// for the audit.' });
  }
  const slot = service === offers.consultation ? sanitize(body.slot, 32) : '';
  const description = [
    site && 'Website ' + site,
    slot && 'Consultation (UTC) ' + slot,
    sanitize(body.description, 3000) || (Object.values(offers).includes(service) ? service : ''),
  ]
    .filter(Boolean)
    .join('\n');

  if (
    !fullName ||
    !email ||
    !EMAIL_REGEX.test(email) ||
    !service ||
    (!Object.values(offers).includes(service) && description.length < 15)
  ) {
    return res.status(422).json({
      ok: false,
      error: 'Please complete all required fields with a valid email and project description.',
    });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  const toEmail = process.env.CONTACT_TO_EMAIL || 'hello.brandbuddies@gmail.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Brand Buddies <onboarding@resend.dev>';

  let saved = false;
  try {
    await addEnquiry(
      await getDatabase(),
      { fullName, businessName, email, phone, service, budget, description },
      slot
    );
    saved = true;
  } catch (error) {
    if (slot || (!resendKey && !webhookUrl && !process.env.BB_CRM_KEY)) {
      return res
        .status(error.status === 409 ? 409 : 503)
        .json({
          ok: false,
          error:
            error.status === 409
              ? error.message
              : 'Unable to save your request. Please contact us by email.',
        });
    }
  }
  const received = () =>
    res
      .status(200)
      .json({
        ok: true,
        message: slot
          ? 'Consultation reserved for ' +
            new Date(slot).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) +
            ' IST. We’ll follow up with meeting details.'
          : 'Thank you. We received your request and will follow up by email.',
      });
  const delivered = await deliverEnquiry({
    fullName, businessName, email, phone, service, budget, description,
  });
  if (!resendKey && !webhookUrl) {
    if (saved || delivered) return received();
    return res.status(503).json({ ok: false, error: 'Please email your request directly.' });
  }
  try {
    if (resendKey) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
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

      if (!response.ok) throw new Error('Notification failed');
    } else if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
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

      if (!response.ok) throw new Error('Notification failed');
    }

    return received();
  } catch {
    if (saved || delivered) return received();
    return res.status(503).json({ ok: false, error: 'Please email your request directly.' });
  }
}
