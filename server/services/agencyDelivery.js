import { randomUUID } from 'node:crypto';

export async function deliverEnquiry(details, send = fetch) {
  const key = process.env.BB_CRM_KEY;
  if (!key) return false;
  const { fullName, businessName, email, phone, service, budget, description } = details;
  const digits = phone.replace(/\D/g, '');
  const supported = /^[1-9]\d{7,14}$/.test(digits);
  const submission_id = randomUUID();
  const payload = JSON.stringify({
    submission_id,
    name: fullName,
    email: email.toLowerCase(),
    phone: supported ? phone : '',
    service,
    notes: [
      businessName && 'Business · ' + businessName,
      budget && 'Budget · ' + budget,
      phone && !supported && 'Phone · ' + phone,
      description,
    ].filter(Boolean).join('\n'),
  });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await send('https://brand-buddies-crm.vercel.app/api/leads?source=website', {
        method: 'POST',
        redirect: 'error',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: payload,
        signal: AbortSignal.timeout(4500),
      });
      if (result.ok && (await result.json()).ok === true) return true;
      if (result.status >= 400 && result.status < 500 && result.status !== 429) break;
    } catch {
      // Retry an ambiguous response with the same receipt ID.
    }
  }
  console.error('CRM delivery incomplete', submission_id);
  return false;
}
