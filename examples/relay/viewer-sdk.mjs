// Reads live frames from a relay session with @brilliantwear/sdk.
// Run:  node relay/viewer-sdk.mjs <sessionId> [relayBase]       (relayBase default http://127.0.0.1:8788)
// Against the real relay: BW_TOKEN=<access-token> node relay/viewer-sdk.mjs <sessionId> wss://api.brilliantwear.com
import { WebSocket } from 'ws';
import { BrilliantWear } from '@brilliantwear/sdk';

// @brilliantwear/sdk 0.1.0 uses the global WebSocket. Node 22 and later have one; Node 18 and 20 need this line.
globalThis.WebSocket ??= WebSocket;

const [, , sessionId, base = 'http://127.0.0.1:8788'] = process.argv;
if (!sessionId) {
  console.error('usage: node relay/viewer-sdk.mjs <sessionId> [relayBase]');
  process.exit(1);
}
const wsBase = base.replace(/^http/, 'ws');

const bw = new BrilliantWear();
let frames = 0;

bw.on('error', (e) => console.error('error:', e.message));

await bw.connect({
  transport: 'relay',
  url: `${wsBase}/v1/relay`,
  relaySessionId: sessionId,
  accessToken: process.env.BW_TOKEN ?? 'mock-token',
  reconnect: false,
});
console.log('viewer: connected');

// A hub announces a device when it connects to it. A viewer that joins later hears nothing,
// so ask for the list. The answer fills bw.devices; it does not emit an event, so wait for it.
bw.listDevices();
for (let i = 0; i < 20 && bw.devices.length === 0; i++) await new Promise((r) => setTimeout(r, 100));
if (bw.devices.length === 0) {
  console.error('no devices: is a hub connected to this session?');
  process.exit(1);
}

for (const device of bw.devices) {
  console.log(`device: ${device.id} (${device.deviceType}, ${device.side}, battery ${device.batteryLevel}%)`);
  device.subscribe('acceleration', (frame) => {
    frames++;
    if (frames % 50 === 1) {
      console.log(`${device.side} acceleration t=${frame.timestamp} x=${frame.x.toFixed(3)} y=${frame.y.toFixed(3)} z=${frame.z.toFixed(3)}`);
    }
    if (frames === 200) {
      console.log(`received ${frames} frames: done`);
      bw.disconnect();
      process.exit(0);
    }
  });
}
