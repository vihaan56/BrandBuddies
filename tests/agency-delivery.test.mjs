import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deliverEnquiry } from '../server/services/agencyDelivery.js';

test('website delivery retries with one receipt and keeps credentials server-side', async () => {
  process.env.BB_CRM_KEY = 'fixture-key';
  const sent = [];
  const result = await deliverEnquiry({
    fullName: 'Example', businessName: 'Test studio', phone: '', email: 'TEST@example.org',
    budget: 'Example budget', description: 'Website enquiry', service: 'Web design'
  }, async (url, options) => {
    assert.equal(url, 'https://brand-buddies-crm.vercel.app/api/leads?source=website');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Authorization, 'Bearer fixture-key');
    sent.push(options.body);
    if (sent.length === 1) throw Error('Network failure');
    return Response.json({ok:true});
  });
  assert.equal(result, true);
  assert.equal(sent.length, 2);
  assert.equal(sent[0], sent[1]);
  assert.ok(!sent[0].includes('fixture-key'));
  const record = JSON.parse(sent[0]);
  assert.ok(record.submission_id);
  assert.equal(record.email, 'test@example.org');
  assert.match(record.notes, /Test studio/);
});
