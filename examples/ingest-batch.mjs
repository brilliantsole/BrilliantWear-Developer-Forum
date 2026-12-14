#!/usr/bin/env node
// Creates a recording, ingests three acceleration frames twice with the same idempotencyKey, reads them back.
// Node 18+, no dependencies. Runs against the local mock server by default:
//   node examples/mock-api/server.mjs        (one terminal)
//   node examples/ingest-batch.mjs           (another)
// Against your own account set BW_API=https://api.brilliantwear.com and BW_TOKEN to an access token of a person
// (an API key acts for nobody, so it cannot create or ingest recordings).
import { randomUUID } from 'node:crypto';

const base = process.env.BW_API || 'http://127.0.0.1:8787';
const token = process.env.BW_TOKEN || '<access-token>';
const headers = { 'content-type': 'application/json', authorization: `Bearer ${token}` };

async function call(method, path, body) {
  const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(json)}`);
  return { status: res.status, json };
}

const start = Date.now() - 10_000;
const rec = await call('POST', '/v1/recordings', {
  title: 'Ingest example',
  sensorConfig: { sensorTypes: ['acceleration'], sampleRates: { acceleration: 50 }, units: { acceleration: 'm/s^2' } },
  devices: [{ deviceId: 'BS-A1B2C3D4', deviceType: 'insole', deviceSide: 'left' }],
  startedAt: new Date(start).toISOString(),
});
const id = rec.json.id;
console.log('created recording', id, `(HTTP ${rec.status})`);

const frames = [0, 1, 2].map((i) => ({
  time: new Date(start + 1000 + i * 20).toISOString(),
  deviceId: 'BS-A1B2C3D4',
  sensorType: 'acceleration',
  x: Number((0.12 + i * 0.01).toFixed(2)),
  y: -9.81,
  z: 0.05,
}));
const body = { idempotencyKey: randomUUID(), frames };

const first = await call('POST', `/v1/recordings/${id}/ingest`, body);
console.log(`first ingest  HTTP ${first.status}`, JSON.stringify(first.json));
const second = await call('POST', `/v1/recordings/${id}/ingest`, body);
console.log(`second ingest HTTP ${second.status}`, JSON.stringify(second.json));

const back = await call('GET', `/v1/recordings/${id}/sensor-data?type=acceleration&limit=10`);
console.log(`read back ${back.json.length} rows (newest first):`);
for (const r of back.json) console.log(' ', r.time, r.device_id, r.sensor_type, r.x, r.y, r.z);
