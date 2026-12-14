---
title: Connect through the relay
audience: [build, ai]
product: relay
last_verified: "2026-12-14 @brilliantwear/sdk@0.1.0 cloud_app@4161fd39"
related:
  - docs/developers/relay-websocket.md
  - docs/developers/data-formats.md
  - docs/developers/authentication.md
  - docs/developers/register-an-app.md
---

# Connect through the relay

The cloud relay carries live sensor frames from a person's hub to a viewer, such as your app, over a WebSocket. This page gets you to your first frames in about three minutes on your own machine, with no account and no hardware, then shows the same connection with your account and the BrilliantWear phone app.

## Before you start

- Node 18 or later and `git`.
- For the live relay: a BrilliantWear account, the BrilliantWear phone app signed in to that account, and a device connected in the app.

## Steps

### Try it locally

1. Get the examples and install them.

   <!-- doctest: run cwd=@tmp slow timeout=600 -->
   ```bash
   git clone https://github.com/brilliantsole/BrilliantWear-Developer-Forum.git
   cd BrilliantWear-Developer-Forum/examples
   npm install
   ```

2. Start the mock relay. It follows the documented behavior of `wss://api.brilliantwear.com/v1/relay` but accepts any token.

   <!-- doctest: run bg cwd=examples frees=relay ready="mock relay on" id=relay -->
   ```bash
   node relay/mock-relay.mjs
   ```

3. In a second terminal, ask for a session and start the hub simulator. The simulator plays a phone hub with a left and a right insole.

   <!-- doctest: run bg cwd=examples ready="hub: connected" export=SID id=hub -->
   ```bash
   SID=$(curl -s -X POST -H 'Authorization: Bearer <access-token>' http://127.0.0.1:8788/v1/relay/session | python3 -c 'import sys,json;print(json.load(sys.stdin)["sessionId"])')
   node relay/hub-simulator.mjs $SID
   ```

4. In a third terminal, run the viewer with the same `SID`.

   <!-- doctest: run cwd=examples id=viewer timeout=60 -->
   ```bash
   node relay/viewer-sdk.mjs $SID
   ```

The viewer does four things, all visible in [`examples/relay/viewer-sdk.mjs`](../../examples/relay/viewer-sdk.mjs):

<!-- doctest: js mode=module prelude=relay-viewer append=relay-viewer timeout=30 -->
```js
import { WebSocket } from "ws";
import { BrilliantWear } from "@brilliantwear/sdk";
globalThis.WebSocket ??= WebSocket;                       // Node 18 and 20 only

// 1. Trade your access token for a one-time ticket, so no token sits in the URL.
const { ticket } = await (await fetch(`${api}/v1/ws-ticket`, {
  method: "POST", headers: { Authorization: `Bearer ${token}` },
})).json();

// 2. Connect as a viewer. A ticket works once, so turn the SDK's own reconnect off.
const bw = new BrilliantWear();
await bw.connect({
  transport: "websocket",
  url: `${wsBase}/v1/relay?role=client&sessionId=${sessionId}&ticket=${ticket}`,
  reconnect: false,
});

// 3. Ask the hub which devices it has. The answer fills bw.devices but fires no event, so wait for it.
bw.listDevices();
for (let i = 0; i < 20 && bw.devices.length === 0; i++) await new Promise((r) => setTimeout(r, 100));

// 4. Subscribe to a sensor on each device.
for (const device of bw.devices) {
  device.subscribe("acceleration", (frame) => console.log(device.side, frame.x, frame.y, frame.z));
}
```

### Use your own account and the phone app

1. Sign in at [portal.brilliantwear.com](https://portal.brilliantwear.com). Create or join an organization and register your app. See [Register an app](register-an-app.md). The app needs a URL the portal can load.
2. In the portal, open **Developer**, find your app and choose its test action. Press **Create Session**. The portal shows a session ID and an SDK snippet.
3. On your phone, open the BrilliantWear app, connect your device, and press **Connect to Portal**. Enter the session ID.
4. In your app, sign in with [Continue with BrilliantWear](continue-with-brilliantwear.md). Use the access token that sign-in returns with the snippet from the portal.
5. Your app now receives frames. The portal loads it in a frame with `bw_session` and `bw_relay` in the query string so it can find the session.

## Result

The three terminals of the local run print this. The viewer prints a sample of the frames, so your timestamps and numbers differ and a run shows a few more lines:

<!-- doctest: output of=viewer target=mock order=any -->
```text
viewer: connected
device: sim-left (insole, left, battery 85%)
device: sim-right (insole, right, battery 78%)
left acceleration t=1797254839198 x=0.138 y=0.120 z=0.959
left acceleration t=1797254839724 x=0.064 y=0.081 z=0.912
right acceleration t=1797254840708 x=0.095 y=-0.078 z=0.932
received 200 frames: done
```

The hub simulator:

<!-- doctest: output of=hub target=mock -->
```text
hub: connected
hub: sim-left acceleration every 20 ms
hub: sim-right acceleration every 20 ms
```

The values come from a simulator, not a person. On the live relay the same code prints your own device's frames. `t` is a timestamp in milliseconds since 1 Jan 1970.

## If it does not work

- **`WebSocket is not defined`.** Add the `globalThis.WebSocket ??= WebSocket` line. See [Install the SDKs](install-the-sdks.md).
- **`no devices: is a hub connected to this session?`** The hub has to be connected to the same session ID before you ask for the list. Start the hub first.
- **`Unexpected server response: 401`.** The token or ticket is missing, expired or already used. A ticket lasts 30 seconds and works once. Fetch a new one for every connection.
- **The live relay closes with code 4003.** The session ID was not issued to this account, or your app is not allowed to view it. See [Who may connect](relay-websocket.md#who-may-connect).
- **The live relay closes with code 4004.** The session ID is an old 32-character one. Create a new one; session IDs are 64 hexadecimal characters.
- **Pressure frames show only x, y and z in the SDK.** The SDK 0.1.0 keeps only `x`, `y` and `z` of each frame. Read the raw frame to get the per-pad `sensors` array. See [Data formats and units](data-formats.md#pressure-frames-over-the-relay) and [`viewer-raw.mjs`](../../examples/relay/viewer-raw.mjs).
- **You called `startScan()` or `connectDevice()` and got an `UNSUPPORTED` error.** A viewer cannot control Bluetooth through the relay. Scan and connect on the phone.

## Related

- [Relay WebSocket reference](relay-websocket.md)
- [Data formats and units](data-formats.md)
- [Authentication](authentication.md)
