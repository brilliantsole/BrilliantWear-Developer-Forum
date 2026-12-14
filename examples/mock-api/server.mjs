#!/usr/bin/env node
// Local mock of a small part of the BrilliantWear REST API. Node 18+, no dependencies.
//
//   node examples/mock-api/server.mjs
//
// It listens on 127.0.0.1:8787 and keeps everything in memory. It imitates the response shapes of:
//   POST /v1/recordings              create a recording
//   POST /v1/recordings/:id/ingest   ingest frames (idempotencyKey)
//   GET  /v1/recordings/:id/sensor-data
//   GET  /v1/devices                 a fixed fake list
//   POST /v1/webhooks                returns a secret once
// Every response carries X-RateLimit-Limit / -Remaining / -Reset. After MOCK_LIMIT calls in a 60 s window
// (env, default 1000) the mock answers 429 with Retry-After. MOCK_WINDOW_SECONDS (default 60) shortens the window.
//
// It is lenient on purpose: any `X-API-Key: bw_live_<anything>` or any `Authorization: Bearer <anything>` is accepted.
// The real API checks the credential, the scopes and the person's consent; this mock checks none of them.
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';

const PORT = Number(process.env.MOCK_PORT || 8787);
const LIMIT = Number(process.env.MOCK_LIMIT || 1000);
const WINDOW_MS = Number(process.env.MOCK_WINDOW_SECONDS || 60) * 1000;

const recordings = new Map(); // id -> recording
const rows = new Map(); // recording id -> sensor rows
const uploads = new Map(); // idempotencyKey -> syncUploadId (global, as in the real API)
let windowStart = Date.now();
let used = 0;

const SCALAR = new Set([
  'acceleration', 'gravity', 'linearAcceleration', 'gyroscope', 'magnetometer', 'gameRotation', 'rotation',
  'orientation', 'barometer', 'stepCounter', 'heartRate', 'rrInterval', 'spo2', 'ambientLight', 'skinTemperature',
  'respirationRate', 'gaze', 'pupilDiameter', 'steps', 'vmc', 'ambientLightLevel', 'battery', 'compassHeading',
]);
const EVENTS = new Set([
  'activity', 'stepDetector', 'tapDetector', 'deviceOrientation', 'blink', 'cognitiveLoad', 'fatigue', 'sleepStage',
  'activitySession',
]);
const WEBHOOK_EVENTS = new Set([
  'RECORDING_CREATED', 'RECORDING_UPDATED', 'RECORDING_DELETED', 'STUDY_ENROLLMENT_CREATED', 'STUDY_ENROLLMENT_UPDATED',
  'CONSENT_GRANTED', 'CONSENT_REVOKED', 'DEVICE_REGISTERED', 'DEVICE_TRANSFERRED', 'APP_INSTALLED', 'APP_UNINSTALLED',
  'APP_LAUNCHED', 'LABEL_CREATED', 'BATCH_READY',
]);
const DEVICES = [
  { id: 'BS-A1B2C3D4', deviceType: 'insole', deviceSide: 'left', placement: 'foot-left', status: 'ACTIVE', isAuthentic: true },
  { id: 'BS-E5F6A7B8', deviceType: 'insole', deviceSide: 'right', placement: 'foot-right', status: 'ACTIVE', isAuthentic: true },
].map((d) => ({
  ...d, model: null, vendor: null, platform: null, hardwareRevision: null,
  registeredAt: '2026-12-01T09:00:00.000Z', updatedAt: '2026-12-01T09:00:00.000Z', acquiredAt: '2026-12-01T09:00:00.000Z',
}));

const cuid = () => 'c' + randomBytes(12).toString('hex');
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const isTime = (v) => typeof v === 'string' && ISO.test(v) && !Number.isNaN(Date.parse(v));
const isNum = (v) => v === undefined || v === null || typeof v === 'number';

class ApiError extends Error {
  constructor(status, code, message, extra = {}) { super(message); this.status = status; this.code = code; this.extra = extra; }
}
const validation = (message) => new ApiError(400, 'VALIDATION_ERROR', message);

function send(res, status, body, headers = {}) {
  const text = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(text), ...headers });
  res.end(text);
}

function authenticate(req) {
  const key = req.headers['x-api-key'];
  const auth = req.headers.authorization;
  if (typeof key === 'string' && key) {
    if (!key.startsWith('bw_live_')) throw new ApiError(401, 'UNAUTHORIZED', 'Invalid API key');
    return;
  }
  if (typeof auth === 'string' && (auth.startsWith('bw_live_') || (auth.startsWith('Bearer ') && auth.length > 7))) return;
  throw new ApiError(401, 'UNAUTHORIZED', 'Authentication required');
}

async function readJson(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return undefined;
  try { return JSON.parse(raw); } catch (e) { throw new ApiError(400, 'REQUEST_ERROR', e.message); }
}

function createRecording(body) {
  if (!body || typeof body !== 'object') throw validation('Required');
  const sc = body.sensorConfig;
  if (sc === undefined) throw validation('Required');
  if (!sc || !Array.isArray(sc.sensorTypes)) throw validation('Required');
  const privacy = body.privacy ?? 'PRIVATE';
  if (!['PUBLIC', 'PRIVATE', 'UNLISTED'].includes(privacy)) {
    throw validation(`Invalid enum value. Expected 'PUBLIC' | 'PRIVATE' | 'UNLISTED', received '${privacy}'`);
  }
  if (body.startedAt !== undefined && !isTime(body.startedAt)) throw validation('Invalid datetime');
  const now = new Date().toISOString();
  const rec = {
    id: cuid(), userId: 'mock-user', teamOrgId: null, title: body.title ?? body.name ?? null, privacy,
    sensorConfig: sc, hostContext: body.hostContext ?? null, startedAt: body.startedAt ?? null, endedAt: null,
    durationSeconds: null, deletedAt: null, createdAt: now, updatedAt: now,
  };
  recordings.set(rec.id, rec);
  rows.set(rec.id, []);
  return rec;
}

function validFrame(f) {
  if (!f || typeof f !== 'object' || !isTime(f.time) || typeof f.deviceId !== 'string') return false;
  if (SCALAR.has(f.sensorType)) {
    return ['x', 'y', 'z', 'w', 'heading', 'pitch', 'roll'].every((k) => isNum(f[k]));
  }
  if (f.sensorType === 'pressure') {
    return Array.isArray(f.sensors) && f.sensors.length >= 1 && f.sensors.length <= 64;
  }
  if (EVENTS.has(f.sensorType)) return f.data !== null && typeof f.data === 'object' && !Array.isArray(f.data);
  return false;
}

function ingest(recordingId, body) {
  const rec = recordings.get(recordingId);
  if (!rec) throw new ApiError(404, 'NOT_FOUND', 'Recording not found');
  if (!body || typeof body !== 'object') throw validation('Required');
  const key = body.idempotencyKey;
  if (key === undefined) throw validation('Required');
  if (typeof key !== 'string' || key.length < 1) throw validation('String must contain at least 1 character(s)');
  if (key.length > 200) throw validation('String must contain at most 200 character(s)');
  if (!Array.isArray(body.frames)) throw validation('Required');
  if (body.frames.length < 1) throw validation('Array must contain at least 1 element(s)');
  if (body.frames.length > 50_000) throw validation('Array must contain at most 50000 element(s)');

  if (uploads.has(key)) return { status: 200, body: { status: 'already_processed', syncUploadId: uploads.get(key) } };

  const arrival = Date.now();
  const anchor = Date.parse(rec.startedAt ?? rec.createdAt);
  const lo = Math.max(Date.UTC(2024, 0, 1), anchor - 30_000);
  const hi = arrival + 30_000;
  const counts = { scalars: 0, pressures: 0, events: 0, invalid: 0, unknown: 0, clamped: 0 };
  const store = rows.get(recordingId);
  for (const f of body.frames) {
    const known = f && (SCALAR.has(f.sensorType) || f.sensorType === 'pressure' || EVENTS.has(f.sensorType));
    if (!known) { counts.unknown++; continue; }
    if (!validFrame(f)) { counts.invalid++; continue; }
    let ms = Date.parse(f.time);
    if (!Number.isFinite(ms) || ms < lo || ms > hi) { ms = arrival; counts.clamped++; }
    const time = new Date(ms).toISOString();
    if (SCALAR.has(f.sensorType)) {
      counts.scalars++;
      store.push({
        time, recording_id: recordingId, device_id: f.deviceId, sensor_type: f.sensorType,
        x: f.x ?? null, y: f.y ?? null, z: f.z ?? null, w: f.w ?? null,
        heading: f.heading ?? null, pitch: f.pitch ?? null, roll: f.roll ?? null, source: 'scalar',
      });
    } else if (f.sensorType === 'pressure') {
      counts.pressures++;
      store.push({
        time, recording_id: recordingId, device_id: f.deviceId, scaled_sum: f.scaledSum ?? null,
        normalized_sum: f.normalizedSum ?? null, sensors: f.sensors, source: 'pressure',
      });
    } else {
      counts.events++;
      store.push({ time, recording_id: recordingId, device_id: f.deviceId, event_type: f.sensorType, data: f.data, source: 'event' });
    }
  }
  const syncUploadId = cuid();
  uploads.set(key, syncUploadId);
  return { status: 201, body: { status: 'ingested', syncUploadId, counts } };
}

function sensorData(recordingId, query) {
  if (!recordings.has(recordingId)) throw new ApiError(403, 'FORBIDDEN', 'Recording not found or access denied');
  const limit = query.has('limit') ? Number(query.get('limit')) : 1000;
  const offset = query.has('offset') ? Number(query.get('offset')) : 0;
  if (!Number.isInteger(limit) || limit < 1 || limit > 10_000) throw validation('limit must be an integer from 1 to 10000');
  if (!Number.isInteger(offset) || offset < 0) throw validation('offset must be an integer of 0 or more');
  const type = query.get('type');
  const deviceId = query.get('deviceId');
  const from = query.get('from') ? Date.parse(query.get('from')) : null;
  const to = query.get('to') ? Date.parse(query.get('to')) : null;
  let list = rows.get(recordingId).filter((r) => {
    if (type && (r.sensor_type ?? (r.source === 'pressure' ? 'pressure' : r.event_type)) !== type) return false;
    if (deviceId && r.device_id !== deviceId) return false;
    const t = Date.parse(r.time);
    return (from === null || t >= from) && (to === null || t <= to);
  });
  list = [...list].sort((a, b) => Date.parse(b.time) - Date.parse(a.time));
  return list.slice(offset, offset + limit);
}

function createWebhook(body) {
  if (!body || typeof body !== 'object' || body.appId === undefined) throw validation('Required');
  let u;
  try { u = new URL(body.url); } catch { throw validation('Invalid url'); }
  if (u.protocol !== 'https:') throw validation('Webhook URL must use https://');
  if (!Array.isArray(body.events) || body.events.length < 1) throw validation('Array must contain at least 1 element(s)');
  for (const e of body.events) {
    if (!WEBHOOK_EVENTS.has(e)) throw validation(`Invalid enum value, received '${e}'`);
  }
  const now = new Date().toISOString();
  // The real secret is 64 hex characters. The mock hands out an obviously fake one.
  return {
    id: cuid(), appId: body.appId, url: body.url, events: body.events, isActive: true, createdAt: now, updatedAt: now,
    secret: 'mock-webhook-secret-' + randomBytes(4).toString('hex'),
  };
}

const server = createServer(async (req, res) => {
  const now = Date.now();
  if (now - windowStart >= WINDOW_MS) { windowStart = now; used = 0; }
  used++;
  const resetS = Math.max(1, Math.ceil((windowStart + WINDOW_MS - now) / 1000));
  const rl = {
    'x-ratelimit-limit': String(LIMIT),
    'x-ratelimit-remaining': String(Math.max(0, LIMIT - used)),
    'x-ratelimit-reset': String(resetS),
  };
  try {
    if (used > LIMIT) {
      throw new ApiError(429, 'TOO_MANY_REQUESTS', 'Too many requests. Please try again in 1 minute.', { 'retry-after': String(resetS) });
    }
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    let m;
    if (path === '/health' && req.method === 'GET') return send(res, 200, { status: 'ok' }, rl);

    const known = path === '/v1/recordings' || path === '/v1/devices' || path === '/v1/webhooks' ||
      /^\/v1\/recordings\/[^/]+\/(ingest|sensor-data)$/.test(path);
    if (!known) {
      return send(res, 404, { message: `Route ${req.method}:${path} not found`, error: 'Not Found', statusCode: 404 }, rl);
    }
    authenticate(req);

    if (path === '/v1/recordings' && req.method === 'POST') return send(res, 201, createRecording(await readJson(req)), rl);
    if ((m = /^\/v1\/recordings\/([^/]+)\/ingest$/.exec(path)) && req.method === 'POST') {
      const out = ingest(m[1], await readJson(req));
      return send(res, out.status, out.body, rl);
    }
    if ((m = /^\/v1\/recordings\/([^/]+)\/sensor-data$/.exec(path)) && req.method === 'GET') {
      return send(res, 200, sensorData(m[1], url.searchParams), rl);
    }
    if (path === '/v1/devices' && req.method === 'GET') return send(res, 200, DEVICES, rl);
    if (path === '/v1/webhooks' && req.method === 'POST') return send(res, 201, createWebhook(await readJson(req)), rl);
    return send(res, 404, { message: `Route ${req.method}:${path} not found`, error: 'Not Found', statusCode: 404 }, rl);
  } catch (e) {
    if (e instanceof ApiError) {
      const { 'retry-after': retryAfter, ...rest } = e.extra;
      return send(res, e.status, { error: e.code, message: e.message }, { ...rl, ...(retryAfter ? { 'retry-after': retryAfter } : {}), ...rest });
    }
    return send(res, 500, { error: 'INTERNAL_ERROR', message: 'Internal server error' }, rl);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`BrilliantWear mock API on http://127.0.0.1:${PORT} (limit ${LIMIT} calls per ${WINDOW_MS / 1000} s)`);
});
