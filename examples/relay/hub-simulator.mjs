// Plays the part of a hub: it announces a left and a right insole, then streams simulated frames to
// every viewer that subscribes. The message shapes are the ones the BrilliantWear phone hub sends.
// Run:  node relay/hub-simulator.mjs <sessionId> [relayBase]      (relayBase default http://127.0.0.1:8788)
// Against the real relay, set BW_TOKEN to an access token for your own account and pass its wss:// base:
//   BW_TOKEN=<access-token> node relay/hub-simulator.mjs <sessionId> wss://api.brilliantwear.com
import { WebSocket } from 'ws';

const [, , sessionId, base = 'http://127.0.0.1:8788'] = process.argv;
if (!sessionId) {
  console.error('usage: node relay/hub-simulator.mjs <sessionId> [relayBase]');
  process.exit(1);
}
const token = process.env.BW_TOKEN ?? 'mock-token';
const wsBase = base.replace(/^http/, 'ws');
const ws = new WebSocket(`${wsBase}/v1/relay?role=hub&sessionId=${sessionId}`, {
  headers: { Authorization: `Bearer ${token}` }, // a hub can send a header: prefer it to ?token=
});

const devices = [
  { id: 'sim-left', name: 'Simulated insole (left)', deviceType: 'insole', side: 'left', batteryLevel: 85 },
  { id: 'sim-right', name: 'Simulated insole (right)', deviceType: 'insole', side: 'right', batteryLevel: 78 },
];
const timers = new Map(); // "deviceId|sensorType" -> interval
const send = (m) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify(m));

ws.on('open', () => {
  console.log('hub: connected');
  send({ type: 'hub/ready', version: 'simulator/1' });
  for (const device of devices) send({ type: 'ble/device/connected', device });
});

ws.on('message', (raw) => {
  let m;
  try { m = JSON.parse(raw.toString()); } catch { return; }
  if (m.type === 'ping') return send({ type: 'pong' });
  if (m.type === 'devices/list') return send({ type: 'devices/list/response', devices });
  if (m.type === 'sensor/subscribe') {
    const key = `${m.deviceId}|${m.sensorType}`;
    if (timers.has(key) || !devices.some((d) => d.id === m.deviceId)) return;
    // The real hub keeps each stream between 20 ms and 1000 ms (so 50 frames per second at most) and batches every 50 ms.
    const interval = Math.min(1000, Math.max(20, Math.round((m.intervalMs ?? 20) / 5) * 5));
    console.log(`hub: ${m.deviceId} ${m.sensorType} every ${interval} ms`);
    let pending = [];
    const tick = setInterval(() => {
      const t = Date.now();
      pending.push(frame(m.sensorType, t, m.deviceId === 'sim-left' ? 0 : Math.PI));
    }, interval);
    const flush = setInterval(() => {
      if (!pending.length) return;
      send({ type: 'sensor/data/batch', deviceId: m.deviceId, sensorType: m.sensorType, frames: pending });
      pending = [];
    }, 50);
    timers.set(key, [tick, flush]);
  }
  if (m.type === 'sensor/unsubscribe') {
    const key = `${m.deviceId}|${m.sensorType}`;
    (timers.get(key) ?? []).forEach(clearInterval);
    timers.delete(key);
  }
  if (['ble/scan/start', 'ble/scan/stop', 'ble/connect', 'ble/disconnect'].includes(m.type)) {
    send({ type: 'error', code: 'UNSUPPORTED', message: 'Connect and scan from the phone; the portal cannot control Bluetooth.' });
  }
});

ws.on('close', (code) => {
  for (const ts of timers.values()) ts.forEach(clearInterval);
  console.log(`hub: closed (${code})`);
  process.exit(0);
});
ws.on('error', (e) => { console.error('hub error:', e.message); process.exit(1); });

// Simulated, not measured: a slow sway, rounded to 6 decimals like the real hub.
function frame(sensorType, t, phase) {
  const a = t / 1200 + phase;
  const r = (v) => Math.round(v * 1e6) / 1e6;
  if (sensorType === 'pressure') {
    const sensors = Array.from({ length: 8 }, (_, i) => r(0.5 + 0.4 * Math.sin(a + i)));
    return { timestamp: t, x: r(0.5 + 0.1 * Math.sin(a)), y: r(0.5 + 0.1 * Math.cos(a)), z: r(sensors.reduce((s, v) => s + v, 0)), sensors };
  }
  return { timestamp: t, x: r(0.2 * Math.sin(a)), y: r(0.15 * Math.cos(a * 0.8)), z: r(1 + 0.1 * Math.sin(a * 1.5)) };
}
