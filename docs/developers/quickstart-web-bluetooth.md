---
title: Get first data over Web Bluetooth
audience: [build, ai]
product: sdk
last_verified: "2026-12-14 brilliantwear@0.0.10"
related:
  - docs/developers/install-the-sdks.md
  - docs/developers/data-formats.md
  - docs/developers/device-sdk-reference.md
  - docs/developers/connect-through-the-relay.md
---

# Get first data over Web Bluetooth

You can read pressure and orientation from a BrilliantWear insole or Sense in a web page with one HTML file, no account and no server code. The page loads the `brilliantwear` package, opens your browser's device chooser, and prints live values.

## Before you start

- A charged insole or Sense, awake. Move it or put weight on it if the chooser does not list it.
- Chrome, Edge or another Chromium browser on desktop or Android. Safari, Firefox and every iOS browser have no Web Bluetooth.
- The page served from `http://localhost` or `https://`. A `file://` page cannot use Web Bluetooth.
- Nothing else holding the device. A device talks to one host at a time, so close the BrilliantWear phone app or any other tool that is connected to it.

## Steps

1. Get the example. Clone this repository and open its `examples` folder, or save [`examples/web-bluetooth/index.html`](../../examples/web-bluetooth/index.html) on its own.
2. Serve it on your machine.

   <!-- doctest: run bg probe=http://127.0.0.1:8789/web-bluetooth/ -->
   ```bash
   cd examples
   python3 -m http.server 8789 --bind 127.0.0.1
   ```

   Any static file server on a `localhost` address works. If `python3 -m http.server` starts but the page never loads (seen with a Homebrew Python on a Mac), use `npx serve examples -l 8789` or `npx http-server examples -a 127.0.0.1 -p 8789` from the repository root instead.

3. Open `http://localhost:8789/web-bluetooth/` in your browser (or the port your server printed).
4. Press **Connect a device** and pick your device in the chooser. The browser asks for the choice every time; it must happen inside a click.
5. Watch the values update. The page asks the device for orientation and pressure every 20 ms.

A shorter version of what the example does:

<!-- doctest: js mode=typecheck prelude=device-sdk -->
```js
import * as BW from "https://unpkg.com/brilliantwear@0.0.10/build/brilliantwear.module.js";

const device = await BW.Device.Connect();          // opens the chooser; resolves when the device is ready

device.addEventListener("pressure", ({ message }) => {
  const { scaledSum, normalizedCenter } = message.pressure;
  console.log(scaledSum, normalizedCenter);
});
device.addEventListener("gameRotation", ({ message }) => {
  console.log(message.gameRotationEuler);          // { heading, pitch, roll } in degrees
});

// A sensor rate is the time between samples in milliseconds, in steps of 5. 0 turns a sensor off.
await device.setSensorConfiguration({ gameRotation: 20, pressure: 20 });   // 20 ms is 50 Hz
```

## Result

The page prints one JSON object that updates as data arrives:

| Field | What it is |
|---|---|
| `name` | The device's Bluetooth name |
| `battery` | Battery level, 0 to 100 |
| `orientation` | `{ heading, pitch, roll }` in degrees, from the `gameRotation` sensor |
| `pressure.scaledSum` | The sum of all pads, on the device's own scale |
| `pressure.normalizedSum` | The sum of all pads, each pad scaled to 0 to 1 |
| `pressure.normalizedCenter` | `{ x, y }`, the center of pressure, 0 to 1 across the sensor |

If no device is awake nearby, the chooser stays empty. When you close it, the page prints `No device connected.` and the browser console logs `NotFoundError: User cancelled the requestDevice() chooser`. That is normal.

## If it does not work

- **The button is disabled and the page says there is no Web Bluetooth.** Use a Chromium browser, turn Bluetooth on, and open the page from `localhost` or `https`.
- **The page never loads, or the server prints nothing.** Use another static server, as under step 2.
- **The chooser is empty.** Wake the device and make sure no other app is connected to it.
- **`Could not connect: ... GATT ...` or `NetworkError`.** The device dropped the link or another host holds it. Close the other host and press the button again.
- **Values arrive more slowly than you asked.** A device does not always deliver the rate you request. Ask for up to 200 Hz with a 5 ms rate, and measure what arrives. See [Data formats and units](data-formats.md#sample-rates).
- **You need two insoles at once.** Use `BW.DevicePair.insoles`. See [Device SDK reference](device-sdk-reference.md#pair-left-and-right-insoles).

## Related

- [Data formats and units](data-formats.md)
- [Device SDK reference](device-sdk-reference.md)
- [Connect through the relay](connect-through-the-relay.md)
