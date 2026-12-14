// Reads live frames from a relay session with @brilliantwear/sdk.
// Run:  node relay/viewer-sdk.mjs <sessionId> [relayBase]       (relayBase default http://127.0.0.1:8788)
// Against the real relay: BW_TOKEN=<access-token> node relay/viewer-sdk.mjs <sessionId> https://api.brilliantwear.com
//
// By default the viewer trades its token for a one-time ticket (POST /v1/ws-ticket) and connects with ?ticket=,
// so no access token lands in a URL or a server log. Set BW_TOKEN_IN_URL=1 to use the SDK's `relay` transport,
// which still puts the token in the URL (what the portal's Developer page shows).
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
const httpBase = base.replace(/^ws/, 'http');
const token = process.env.BW_TOKEN ?? 'mock-token';

const bw = new BrilliantWear();
let frames = 0;

bw.on('error', (e) => console.error('error:', e.message));

if (process.env.BW_TOKEN_IN_URL) {
  await bw.connect({
    transport: 'relay',
    url: `${wsBase}/v1/relay`,
    relaySessionId: sessionId,
    accessToken: token,
    reconnect: false,
  });
} else {
  const res = await fetch(`${httpBase}/v1/ws-ticket`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`ticket request failed: ${res.status}`);
  const { ticket } = await res.json();
  // A ticket works once, so turn off the SDK's automatic reconnect and fetch a new ticket yourself to reconnect.
  await bw.connect({
    transport: 'websocket',
    url: `${wsBase}/v1/relay?role=client&sessionId=${sessionId}&ticket=${ticket}`,
    reconnect: false,
  });
}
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
  let own = 0; // print every device's 1st, 51st, ... frame, so each device shows up in the sample
  device.subscribe('acceleration', (frame) => {
    frames++;
    if (own++ % 50 === 0) {
      console.log(`${device.side} acceleration t=${frame.timestamp} x=${frame.x.toFixed(3)} y=${frame.y.toFixed(3)} z=${frame.z.toFixed(3)}`);
    }
    if (frames === 200) {
      console.log(`received ${frames} frames: done`);
      bw.disconnect();
      process.exit(0);
    }
  });
}
