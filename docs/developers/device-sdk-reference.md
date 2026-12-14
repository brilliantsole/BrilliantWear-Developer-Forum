---
title: Device SDK reference
audience: [build, ai]
product: sdk
last_verified: "2026-12-14 brilliantwear@0.0.10"
related:
  - docs/developers/quickstart-web-bluetooth.md
  - docs/developers/data-formats.md
  - docs/developers/install-the-sdks.md
---

# Device SDK reference

The names below are the ones you need to read an insole or a Sense with `brilliantwear` 0.0.10: connect, configure sensors, listen for values, and pair a left and a right insole. Each name was checked against the published package. The generated API documentation lists everything else.

## Connect and disconnect

| Name | What it does |
|---|---|
| `await BW.Device.CanConnect()` | Resolves to `true` when the browser has a Bluetooth radio. It is asynchronous in 0.0.10 |
| `await BW.Device.Connect()` | Opens the browser's device chooser and resolves to a connected `Device`, or `undefined` if you close the chooser. Call it inside a click |
| `new BW.Device()` then `device.connect()` or `device.toggleConnection()` | Connect a device object you made yourself |
| `device.disconnect()` | Close the link |
| `device.isConnected` | `true` only when the device is fully ready |
| `device.connectionStatus` | `"notConnected"`, `"connecting"`, `"connected"` or `"disconnecting"` |

## Describe a device

| Name | Value |
|---|---|
| `device.name` | The device's Bluetooth name |
| `device.type` | For example `"leftInsole"` or `"rightInsole"` |
| `device.isInsole`, `device.side` | `true` for an insole; `"left"` or `"right"` |
| `device.batteryLevel` | 0 to 100 |
| `device.numberOfPressureSensors` | 8 on an insole, 16 on a Sense |
| `device.availableSensorTypes`, `device.sensorTypes`, `device.continuousSensorTypes` | The sensors this device offers |

## Configure sensors

<!-- doctest: js mode=typecheck prelude=device-sdk -->
```js
await device.setSensorConfiguration({ gameRotation: 20, pressure: 20 });  // ms between samples
console.log(device.sensorConfiguration);
await device.clearSensorConfiguration();                                  // turns everything off
```

The rate is the time between samples in milliseconds, in multiples of 5. 0 turns a sensor off. See [Sample rates](data-formats.md#sample-rates). Calling this before the device is connected throws `Error: notConnected`.

## Listen for values

<!-- doctest: js mode=typecheck prelude=device-sdk -->
```js
device.addEventListener("pressure", (event) => event.message.pressure);
device.addEventListener("gameRotation", (event) => event.message.gameRotationEuler);
device.addEventListener("linearAcceleration", (event) => event.message.linearAcceleration);
device.addEventListener("batteryLevel", (event) => event.message.batteryLevel);
device.addEventListener("isConnected", () => console.log(device.isConnected));
```

- Every sensor type is also an event name. `sensorData` fires for all of them and carries `timestamp` and the `sensorType`.
- `removeEventListener(type, listener)` removes one. `await device.waitForEvent(type)` waits for one.
- There is no `disconnected` event. Listen for `isConnected` or `connectionStatus`.

## Pair left and right insoles

<!-- doctest: js mode=typecheck prelude=device-sdk -->
```js
const pair = BW.DevicePair.insoles;
pair.addEventListener("pressure", (event) => console.log(event.message));   // both insoles combined
pair.addEventListener("leftPressure", (event) => console.log("left", event.message));
pair.addEventListener("rightPressure", (event) => console.log("right", event.message));
pair.setSensorConfiguration({ pressure: 20 });                               // both at once
BW.Device.Connect();                                                         // connect one insole, then the other
```

`BW.DevicePair.insoles` assigns each connected insole to its side. Events are available with a `left` or `right` prefix and the event name capitalised, such as `leftGameRotation`.

## Vibration

`device.vibrationLocations` lists the places on a device that can vibrate, and `device.triggerVibration(...)` plays a pattern. The locations are drawn from `front`, `rear`, `left` and `right`. See the generated API documentation for the pattern format.

## Limits

- Web Bluetooth needs a Chromium browser and a secure context. See [Get first data over Web Bluetooth](quickstart-web-bluetooth.md).
- The package exports more device and sensor names than this page covers. Use the names on this page. The published 0.0.10 lists no separate Sense device type, so read `device.type` on your own Sense to see what it reports.
- The public repository's `main` branch can be ahead of the version on npm. Where they differ, this page follows the npm version.

## Related

- [Generated API documentation](https://brilliantsole.github.io/BrilliantWear-JavaScript-SDK/docs/). It is titled with the package's earlier name, `brilliantsole`, and may trail the npm version
- [Live examples gallery](https://brilliantsole.github.io/BrilliantWear-JavaScript-SDK/). Pressure, 3D, balance and more, as pages you open in Chrome. The pages loaded on 14 Dec 2026; connecting a device was not tried
- [Data formats and units](data-formats.md)
- [Install the SDKs](install-the-sdks.md)
