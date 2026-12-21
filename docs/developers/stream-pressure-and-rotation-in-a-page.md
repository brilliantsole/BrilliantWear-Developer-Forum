---
title: Stream pressure and rotation in a web page
audience: [build, ai]
product: sdk
last_verified: "2026-12-21 brilliantwear@0.0.11"
related:
  - docs/developers/install-the-sdks.md
  - docs/developers/quickstart-web-bluetooth.md
  - docs/developers/device-sdk-reference.md
  - docs/developers/data-formats.md
---

# Stream pressure and rotation in a web page

A single HTML file can connect to a BrilliantWear insole over Web Bluetooth and print pressure and rotation live. The page loads the `brilliantwear` device SDK from a URL, so you need no install and no account.

## Before you start

- Chrome or Edge, and a BrilliantWear insole.
- A way to serve a file from `localhost`. Web Bluetooth needs a secure context, and `localhost` counts.
- `brilliantwear` is the device SDK. `brilliantsole` is an older name for it. Do not install that one.

## Steps

1. Check the current version of the package:

   <!-- doctest: skip reason="reads the live npm registry" -->
   ```bash
   npm view brilliantwear version
   ```

2. Save this as `index.html`. The import is pinned to a version so your page cannot change under you.

   <!-- doctest: skip reason="needs a real device and a Bluetooth chooser; the full example in examples/web-bluetooth is the checked version" -->
   ```html
   <button id="go">Connect a device</button>
   <pre id="out">Press the button.</pre>

   <script type="module">
     import * as BW from
       "https://unpkg.com/brilliantwear@0.0.11/build/brilliantwear.module.js";

     const out = document.getElementById("out");
     const latest = {};
     const show = () => (out.textContent = JSON.stringify(latest, null, 2));

     document.getElementById("go").onclick = async () => {
       const device = await BW.Device.Connect();
       if (!device) return;
       latest.name = device.name;

       device.addEventListener("pressure", ({ message }) => {
         latest.pressure = Number(message.pressure.scaledSum.toFixed(4));
         show();
       });
       device.addEventListener("gameRotation", ({ message }) => {
         const { heading, pitch, roll } = message.gameRotationEuler;
         latest.orientation = {
           heading: Math.round(heading),
           pitch: Math.round(pitch),
           roll: Math.round(roll),
         };
         show();
       });

       await device.setSensorConfiguration({ pressure: 20, gameRotation: 20 });
     };
   </script>
   ```

3. Serve the folder, then open `http://localhost:8789/index.html`:

   <!-- doctest: skip reason="starts a server that stays running" -->
   ```bash
   python3 -m http.server 8789 --bind 127.0.0.1
   ```

   If that server starts but the page never loads, use `npx serve -l 8789` instead.

4. Select **Connect a device** and choose your insole.

## Result

The page prints your device name, a `pressure` number and an `orientation` with `heading`, `pitch` and `roll`, updating as you press and move the insole.

What the code does:

- `BW.Device.Connect()` opens the browser's own device chooser, so it must run inside a click. It returns a device, or nothing if the person closes the chooser.
- `pressure` events carry a message. `scaledSum` is how hard the foot presses, all pads added together.
- `gameRotation` gives heading, pitch and roll in degrees.
- `setSensorConfiguration` sets the rate: the time between readings in milliseconds, in steps of 5. `20` is 50 readings a second; `5` asks for up to 200 Hz. A device does not always deliver the rate you ask for, so measure what arrives.
- The motion frame is +x to the right, +y up, +z toward the heel. Acceleration is in g, rotation speed in degrees per second. See [Data formats and units](data-formats.md).

## If it does not work

- **The chooser is empty.** Wake the device and make sure no other app is connected to it.
- **The page says there is no Web Bluetooth.** Use Chrome or Edge, turn Bluetooth on, and open the page from `localhost` or `https`.
- **`import "brilliantwear"` fails in Node with `window is not defined`.** Import `brilliantwear/node` instead. See [Install the SDKs](install-the-sdks.md).

## Related

- [Install the SDKs](install-the-sdks.md)
- [Get first data over Web Bluetooth](quickstart-web-bluetooth.md)
- [Device SDK reference](device-sdk-reference.md)
