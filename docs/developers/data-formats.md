---
title: Data formats and units
audience: [build, ai]
product: sdk
last_verified: "2026-12-14 brilliantwear@0.0.10 @brilliantwear/sdk@0.1.0 cloud_app@4161fd39"
related:
  - docs/developers/quickstart-web-bluetooth.md
  - docs/developers/relay-websocket.md
  - docs/developers/ingest-recordings.md
  - docs/developers/device-sdk-reference.md
---

# Data formats and units

A BrilliantWear sensor reading looks different in each of the three places you meet it: as an event from the device SDK, as a frame on the relay, and as a row you upload to the cloud API. This page gives the shape, axes and units for the first two, says which values are confirmed and which you should check on your own device, and points to the ingest page for the third.

## Where a frame appears

| You are using | A reading is | Page |
|---|---|---|
| `brilliantwear`, Bluetooth straight to a device | An event whose `message` holds the value, such as `message.pressure` | This page |
| `@brilliantwear/sdk` | A frame `{ deviceId, sensorType, timestamp, x, y, z }`. It never carries `w` or per-pad `sensors` | This page |
| The raw relay message | A batch whose frames carry `timestamp`, `x`, `y`, `z`, plus `w` or `sensors` for some sensors. `deviceId` and `sensorType` sit on the message | This page |
| The REST API, `POST /v1/recordings/<id>/ingest` | A frame with `time`, `deviceId`, `sensorType` and the values | [Ingest recordings](ingest-recordings.md) |

The three shapes are not interchangeable. Convert at the edge of your app.

## Motion sensors

Event values from the device SDK. Each continuous sensor has its own event name, and a combined `sensorData` event carries all of them.

| `sensorType` | Value | Unit | Basis |
|---|---|---|---|
| `linearAcceleration` | `{ x, y, z }` | g, gravity removed, in the sensor's own frame | The SDK's graph example multiplies it by 9.8 to get meters per second squared |
| `acceleration` | `{ x, y, z }` | The same accelerometer scale, gravity included | Check: hold the device still. The vector length is about 1 if the unit is g |
| `gravity` | `{ x, y, z }` | The same scale | Check as above |
| `gyroscope` | `{ x, y, z }` | Degrees per second | The SDK source and examples |
| `magnetometer` | `{ x, y, z }` | Device scale. The SDK does not label the unit | Check against a reference |
| `gameRotation`, `rotation` | `{ x, y, z, w }` quaternion, unitless | | The event also carries `gameRotationEuler` or `rotationEuler` |
| `orientation` | `{ heading, pitch, roll }` | Degrees | The SDK source |
| `stepCounter` | A number | Cumulative steps | |
| `stepDetector`, `tapDetector` | `{}` | An event with no payload | |
| `activity` | `{ still, walking, running, bicycle, vehicle, tilting }` | Booleans | |
| `barometer` | A number | The SDK does not label the unit | Check |

Device vectors are 16-bit integers multiplied by a per-sensor scalar the device reports when it connects, so units come from the device, not from the SDK.

## Motion frame and axes

The rotation quaternions use a three.js-style frame:

- **+x** points right, **+y** points up, and **+z** points toward the heel. The toes are at −z.
- The SDK's Euler angles use the YXZ order. `heading` turns about y, `pitch` about x, and `roll` about z, all in degrees.
- To place a model of an insole in a three.js scene, copy the quaternion onto an object that lies along z with its top toward +y.
- On real walking recordings of a pair of insoles (7 Nov 2026), y was vertical. With the SDK's frame, push-off read as heel-up positive pitch of about +65 degrees and landing as toes-up negative pitch. Both insoles of a pair use the same convention.
- If your app uses z-up axes, convert once at the edge: for a vector, `x_app = −z_sdk`, `y_app = −x_sdk`, `z_app = y_sdk`, with `w` unchanged for a quaternion.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/illustrations/insole-axes-dark.svg">
  <img alt="A right insole lying flat with the SDK axes drawn from its middle: +x to the right, +y up out of the top, +z toward the heel" src="../assets/illustrations/insole-axes.svg" width="720">
</picture>

*The SDK frame on a right insole lying flat: +x to the right, +y up out of the top, +z toward the heel.*

## Pressure sensors

A `pressure` event holds one object, `message.pressure`:

| Field | Meaning |
|---|---|
| `sensors` | One entry per pad: 8 on an insole, 16 on a Sense. Each has `position` (`{ x, y }`, 0 to 1 across the sensor), `rawValue` (an integer up to 65535), `scaledValue`, `normalizedValue` (0 to 1) and `weightedValue` |
| `scaledSum` | The sum of all pad values on the device's scale |
| `normalizedSum` | The sum of the pads after each is scaled to 0 to 1 |
| `center`, `normalizedCenter` | The center of pressure as `{ x, y }`, 0 to 1 across the sensor |

Two things to know about scale:

- On a pair of insoles in 7 Nov 2026 walking recordings, `scaledSum` read about 0.035 to 0.04 for one body weight, with a resting noise of 0.0003 to 0.0008. Raw pad values reached about 1400. Treat the scale as uncalibrated. Do not set a threshold from a simulator: a detector that assumes a different scale sees nothing on a real device.
- `normalizedValue` uses a range that adapts as the device is used, so compare it within a session, not across sessions.

## Pressure frames over the relay

A relay frame is smaller than the device event. For `pressure` it holds `x` and `y`, the normalized center of pressure, `z`, the normalized sum, and a `sensors` array of the normalized value of each pad:

<!-- doctest: json role=sample -->
```json
{ "timestamp": 1797254675045, "x": 0.437709, "y": 0.421771, "z": 3.4584,
  "sensors": [0.250836, 0.102065, 0.319154, 0.702512, 0.899681, 0.729386, 0.348194, 0.106572] }
```

That frame came from the hub simulator in `examples/relay`, so the numbers are simulated. `@brilliantwear/sdk` 0.1.0 keeps only `x`, `y` and `z` when it builds a frame, so the `sensors` array and the quaternion's `w` are dropped. Read the raw WebSocket message to get it. See [`viewer-raw.mjs`](../../examples/relay/viewer-raw.mjs).

Other relay frames map the device values like this:

| `sensorType` | Frame fields |
|---|---|
| `acceleration`, `gravity`, `linearAcceleration`, `gyroscope`, `magnetometer` | `x`, `y`, `z` as the device SDK gives them |
| `gameRotation`, `rotation` | `x`, `y`, `z`, `w` |
| `orientation` | `x` is heading, `y` is pitch, `z` is roll, in degrees |
| `barometer` | `x` is the value; `y` and `z` are `null` |

Values are rounded to 6 decimals.

## Units by path

The device SDK and the cloud ingest page state different units for acceleration. The API stores what you send and does not convert (see [Ingest recordings](ingest-recordings.md)), so convert at the edge of your app.

| Value | Device SDK and relay | Cloud ingest |
|---|---|---|
| `linearAcceleration` | g, gravity removed | m/s², per BrilliantWear's sensor catalog |
| `acceleration`, `gravity` | The accelerometer scale. About 1 at rest if the unit is g | m/s². About 9.81 at rest |
| `gyroscope` | Degrees per second | Degrees per second |
| `magnetometer` | Device scale, not labeled by the SDK | µT |
| Rotation quaternions | Unitless | Unitless |
| `pressure` | Raw pad values and uncalibrated scaled values, 8 pads on an insole. No unit | The API checks no unit. The developer MCP server's sensor list labels pressure as newtons and an insole as 16 cells, which does not match the SDK. Treat pressure as uncalibrated |

To upload SDK acceleration, multiply by 9.80665 first (the SDK's graph example rounds to 9.8), after you check on your own device that the vector length at rest is about 1. Record what you send in `sensorConfig.units`. Which unit is the right one for each path has not been settled between the SDK and the cloud catalog, so treat the table as what each side states today.

## Timestamps

Frames carry `timestamp` in milliseconds since 1 Jan 1970. The device sends only the low 16 bits of its millisecond clock. The SDK completes the rest from the host's clock when the frame arrives, so a timestamp is good to within the Bluetooth delay, not exact device time. Use differences between frames of one device. Do not compare timestamps of two devices to the millisecond. A device clock wrap is corrected when the difference exceeds 60 seconds.

## Sample rates

- A sensor rate in the device SDK is the time between samples in milliseconds, in steps of 5, from 5 up to 65530. 0 turns the sensor off. 5 ms asks for up to 200 Hz, and 20 ms asks for 50 Hz.
- A device does not always deliver the rate you ask for. Measure what arrives, and write "up to 200 Hz" when you describe it.
- The BrilliantWear phone hub sends each stream at most every 20 ms, which is 50 frames per second. The relay does not limit the rate itself, so a custom hub could send faster.

## Limits

- Sensor types in the SDK's list that are not on insoles or Sense, such as heart-rate or trackpad types, do nothing on those devices.
- The SDK does not attach units to values. The Basis column above says where each unit comes from and where you should check it.
- Metric and degrees only: every unit here is metric or an angle. Convert for display in your own UI.

## Related

- [Get first data over Web Bluetooth](quickstart-web-bluetooth.md)
- [Relay WebSocket reference](relay-websocket.md)
- [Ingest recordings](ingest-recordings.md)
- [Device SDK reference](device-sdk-reference.md)
