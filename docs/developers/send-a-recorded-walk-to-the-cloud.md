---
title: Send a recorded walk to the cloud
audience: [build, ai]
product: api
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/developers/ingest-recordings.md
  - docs/developers/webhooks.md
  - docs/developers/data-formats.md
  - docs/developers/continue-with-brilliantwear.md
---

# Send a recorded walk to the cloud

A Node script can create a recording, upload sensor frames in batches and close the recording. It uses a person's access token, not an API key. To be told when a recording changes, see [Webhooks](webhooks.md), which also shows how to check a webhook's signature.

## Before you start

- Node 20 or later.
- A person's access token. An API key cannot create or ingest recordings, because a recording belongs to a person. [Continue with BrilliantWear](continue-with-brilliantwear.md) shows how to get one.
- A file `frames.json`: a JSON array of frames in the ingest format, with acceleration as the device SDK reports it, in g. Each frame has a `time`, a `deviceId`, a `sensorType` and the numbers. Two small frames look like this. The full format is in [Ingest recordings](ingest-recordings.md).

<!-- doctest: skip reason="a sample of the frames file the script reads, not a request" -->
```json
[
  {
    "time": "2026-12-21T09:30:00.000Z",
    "deviceId": "BS-A1B2C3D4",
    "sensorType": "linearAcceleration",
    "x": 0.009,
    "y": 0.0105,
    "z": -0.0081
  },
  {
    "time": "2026-12-21T09:30:00.020Z",
    "deviceId": "BS-A1B2C3D4",
    "sensorType": "linearAcceleration",
    "x": 0.011,
    "y": 0.0098,
    "z": -0.0077
  }
]
```

- The API never converts units, and it documents acceleration in m/s². The SDK's `linearAcceleration` is in g. The script below multiplies by 9.80665 before it uploads and declares `m/s^2` in `sensorConfig.units`. See [Data formats and units](data-formats.md).
- These steps were checked against a practice server on 21 Dec 2026, not the live API.

## Steps

1. Save this as `upload.mjs`.

   <!-- doctest: skip reason="needs a real person's access token and calls the live API" -->
   ```js
   import { randomUUID } from "node:crypto";
   import { readFileSync } from "node:fs";

   const base = process.env.BW_API;
   const token = process.env.BW_TOKEN;
   const G = 9.80665; // the SDK reports g; the API documents m/s^2
   const frames = JSON.parse(readFileSync("frames.json", "utf8")).map((f) =>
     f.sensorType === "linearAcceleration"
       ? { ...f, x: f.x == null ? null : f.x * G, y: f.y == null ? null : f.y * G, z: f.z == null ? null : f.z * G }
       : f,
   );

   async function call(method, path, body) {
     const res = await fetch(base + path, {
       method,
       headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
       body: body && JSON.stringify(body),
     });
     const json = await res.json();
     if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(json)}`);
     return json;
   }

   const { id } = await call("POST", "/v1/recordings", {
     title: "Morning walk",
     startedAt: frames[0].time,
     sensorConfig: {
       sensorTypes: ["linearAcceleration"],
       sampleRates: { linearAcceleration: 50 },
       units: { linearAcceleration: "m/s^2" },
     },
     devices: [{ deviceId: "BS-A1B2C3D4", deviceType: "insole", deviceSide: "left" }],
   });
   console.log("created recording", id);

   for (let i = 0; i < frames.length; i += 500) {
     const batch = frames.slice(i, i + 500);
     const r = await call("POST", `/v1/recordings/${id}/ingest`, {
       idempotencyKey: randomUUID(),
       frames: batch,
     });
     console.log(`batch ${i / 500 + 1}: ${r.status}`, JSON.stringify(r.counts));
   }

   await call("PATCH", `/v1/recordings/${id}`, { endedAt: frames.at(-1).time });
   ```

2. Run it:

   <!-- doctest: skip reason="needs a real person's access token" -->
   ```bash
   export BW_API=https://api.brilliantwear.com
   export BW_TOKEN=<access-token>
   node upload.mjs
   ```

3. Read the notes on what the script does. Every batch carries an `idempotencyKey`. If a connection drops and you resend the same batch with the same key, the API answers `already_processed` and stores nothing twice. Read `counts` in each answer: a frame that is invalid or of an unknown type is dropped without an error.

## Result

`upload.mjs` prints `created recording <recording-id>` and one line per batch with `counts`. The recording is now in the person's list in the portal.

## If it does not work

- **`401` or `403` on create.** You used an API key, or the token lacks `RECORDINGS_WRITE`. Use a person's access token. See [Scopes and consent](scopes-and-consent.md).
- **Acceleration values look ten times too small.** Frames in g were uploaded without the conversion. The API stores what it receives.
- **`already_processed` and nothing written.** That key was used before. Use a new `idempotencyKey` for a new batch.

## Related

- [Ingest recordings](ingest-recordings.md)
- [Webhooks](webhooks.md)
- [Data formats and units](data-formats.md)
