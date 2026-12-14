// Reads the relay with a plain WebSocket and no SDK, so you can see every field of every frame,
// including the per-pad `sensors` array of a pressure frame.
// Run:  node relay/viewer-raw.mjs <sessionId> [relayBase]
import { WebSocket } from 'ws';

const [, , sessionId, base = 'http://127.0.0.1:8788'] = process.argv;
if (!sessionId) {
  console.error('usage: node relay/viewer-raw.mjs <sessionId> [relayBase]');
  process.exit(1);
}
const ws = new WebSocket(`${base.replace(/^http/, 'ws')}/v1/relay?role=client&sessionId=${sessionId}`, {
  headers: { Authorization: `Bearer ${process.env.BW_TOKEN ?? 'mock-token'}` },
});
let batches = 0;

ws.on('open', () => {
  ws.send(JSON.stringify({ type: 'devices/list' }));
  ws.send(JSON.stringify({ type: 'sensor/subscribe', deviceId: 'sim-left', sensorType: 'pressure', intervalMs: 20 }));
});
ws.on('message', (raw) => {
  const m = JSON.parse(raw.toString());
  if (m.type === 'sensor/data/batch' && m.sensorType === 'pressure') {
    batches++;
    if (batches === 1) console.log('first batch:', JSON.stringify({ ...m, frames: m.frames.slice(0, 1) }));
    if (batches === 5) {
      const f = m.frames.at(-1);
      console.log(`pressure frame: ${f.sensors.length} pad values, centre of pressure (${f.x}, ${f.y}), sum ${f.z}`);
      ws.close();
    }
  } else {
    console.log('message:', JSON.stringify(m));
  }
});
ws.on('close', () => process.exit(0));
