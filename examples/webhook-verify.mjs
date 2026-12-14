#!/usr/bin/env node
// Verify a BrilliantWear webhook signature. Node 18+, no dependencies.
//   node examples/webhook-verify.mjs           self-test: signs a sample delivery and verifies it (no network)
//   node examples/webhook-verify.mjs --serve   serve a receiver on http://127.0.0.1:8788/webhook (Ctrl+C to stop)
//   node examples/webhook-verify.mjs --send    post a signed and a tampered sample to that receiver
// The secret is WEBHOOK_SECRET (the value POST /v1/webhooks returned once). The default below is a demo value.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';

const secret = process.env.WEBHOOK_SECRET || 'demo-secret-not-for-real-use';
const PORT = 8788;

/** What the API sends in X-BW-Signature: "sha256=" + hex(HMAC-SHA256(secret, raw request body)). */
export function sign(rawBody, key) {
  return 'sha256=' + createHmac('sha256', key).update(rawBody).digest('hex');
}

/** Constant-time check of the header against the raw body (the exact bytes received, before any JSON parsing). */
export function verify(rawBody, header, key) {
  if (typeof header !== 'string') return false;
  const a = Buffer.from(header);
  const b = Buffer.from(sign(rawBody, key));
  return a.length === b.length && timingSafeEqual(a, b);
}

const seen = new Set(); // delivery ids already handled (use a shared store in production)
const MAX_AGE_MS = 5 * 60_000;

/** Returns { ok, status, reason }. */
export function handleDelivery(rawBody, headers, key) {
  if (!verify(rawBody, headers['x-bw-signature'], key)) return { ok: false, status: 401, reason: 'bad signature' };
  const delivery = JSON.parse(rawBody);
  if (Math.abs(Date.now() - Date.parse(delivery.timestamp)) > MAX_AGE_MS) return { ok: false, status: 400, reason: 'timestamp too old' };
  if (seen.has(delivery.id)) return { ok: true, status: 200, reason: 'duplicate, ignored' };
  seen.add(delivery.id);
  return { ok: true, status: 200, reason: `handled ${delivery.event}` };
}

function sampleDelivery() {
  return JSON.stringify({
    id: 'c-demo-delivery-1',
    event: 'RECORDING_UPDATED',
    payload: {
      recordingId: '<recording-id>',
      userId: '<pseudonymous-user-id>',
      createdAt: '2026-12-14T09:00:00.000Z',
      startedAt: '2026-12-14T09:00:00.000Z',
      endedAt: '2026-12-14T09:30:00.000Z',
      updatedAt: '2026-12-14T09:30:01.000Z',
    },
    timestamp: new Date().toISOString(),
  });
}

const mode = process.argv[2];

if (mode === '--serve') {
  createServer((req, res) => {
    if (req.method !== 'POST' || req.url !== '/webhook') { res.writeHead(404).end(); return; }
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8'); // keep the raw text: verify before parsing
      const r = handleDelivery(raw, req.headers, secret);
      console.log(`${req.headers['x-bw-event'] ?? '-'} ${req.headers['x-bw-delivery'] ?? '-'} -> ${r.status} ${r.reason}`);
      res.writeHead(r.status).end(); // any 2xx marks the delivery done; anything else is retried
    });
  }).listen(PORT, '127.0.0.1', () => console.log(`receiver on http://127.0.0.1:${PORT}/webhook`));
} else if (mode === '--send') {
  const body = sampleDelivery();
  const headers = { 'content-type': 'application/json', 'x-bw-event': 'RECORDING_UPDATED', 'x-bw-delivery': 'c-demo-delivery-1' };
  for (const [label, text, sig] of [
    ['signed  ', body, sign(body, secret)],
    ['tampered', body.replace('RECORDING_UPDATED', 'RECORDING_DELETED'), sign(body, secret)],
  ]) {
    const res = await fetch(`http://127.0.0.1:${PORT}/webhook`, { method: 'POST', headers: { ...headers, 'x-bw-signature': sig }, body: text });
    console.log(`${label} -> HTTP ${res.status}`);
  }
} else {
  const body = sampleDelivery();
  const header = sign(body, secret);
  const checks = [
    ['valid signature', verify(body, header, secret), true],
    ['body changed by one word', verify(body.replace('UPDATED', 'DELETED'), header, secret), false],
    ['wrong secret', verify(body, header, 'another-secret'), false],
    ['missing header', verify(body, undefined, secret), false],
  ];
  let failed = 0;
  for (const [name, got, want] of checks) {
    const pass = got === want;
    if (!pass) failed++;
    console.log(`${pass ? 'PASS' : 'FAIL'}: ${name} -> verify() = ${got}`);
  }
  console.log(`X-BW-Signature: ${header}`);
  process.exit(failed ? 1 : 0);
}
