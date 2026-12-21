---
title: Ingest recordings
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/rest-api.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/devices-api.md
  - docs/developers/webhooks.md
  - docs/developers/errors.md
---

# Ingest recordings

You create a recording, send sensor frames to it in batches, close it, and read the stored rows back. A batch carries an `idempotencyKey`, so a retried upload never writes the same rows twice.

A recording belongs to a person. Create it and ingest into it with a user access token, or with an OAuth token that holds `RECORDINGS_WRITE`. An API key acts for nobody and cannot create or ingest.

## Create a recording

<!-- doctest: http as=wearer target=mock,stack body=next expect=201 id=create capture="recording-id=$.id" -->
```http
POST /v1/recordings
Authorization: Bearer <access-token>
Content-Type: application/json
```

<!-- doctest: json role=body -->
```json
{
  "title": "Morning walk",
  "privacy": "PRIVATE",
  "sensorConfig": {
    "sensorTypes": ["acceleration", "pressure"],
    "sampleRates": { "acceleration": 50 },
    "units": { "acceleration": "m/s^2" }
  },
  "devices": [{ "deviceId": "BS-A1B2C3D4", "deviceType": "insole", "deviceSide": "left" }],
  "startedAt": "2026-12-14T09:30:00.000Z"
}
```

| Field | Required | Rule |
|---|---|---|
| `sensorConfig.sensorTypes` | Yes | An array of sensor type names |
| `sensorConfig.sampleRates` | No | Hertz per sensor type, the rate you asked for. A device delivers up to the rate you request and not always exactly that |
| `sensorConfig.units` | No | A unit label per sensor type, up to 32 characters. Stored, not checked |
| `title` | No | Up to 200 characters. `name` is an alias |
| `privacy` | No | `PRIVATE` (default), `UNLISTED` or `PUBLIC` |
| `hostContext` | No | `app` (up to 100 characters), `platform`, `appVersion`, `deviceModel`, `firmwareVersion` (up to 64 characters). All optional strings |
| `devices[]` | No | `deviceId`, `deviceType` (up to 64 characters), optional `deviceSide` (`left` or `right`) and `placement` (up to 60 characters). Unknown device IDs are added |
| `startedAt` | No | ISO 8601 in UTC. A start before 1 Jan 2024 is raised to that date, and one more than a day ahead becomes now |

The answer is `201` with the recording: `id`, `userId`, `title`, `privacy`, `sensorConfig`, `hostContext`, `startedAt`, `endedAt`, `durationSeconds`, `createdAt` and `updatedAt`. Keep the `id`.

## Ingest frames

<!-- doctest: http as=wearer target=mock,stack body=next expect=201 id=ingest -->
```http
POST /v1/recordings/<recording-id>/ingest
Authorization: Bearer <access-token>
Content-Type: application/json
```

<!-- doctest: json role=body -->
```json
{
  "idempotencyKey": "3f0c5d6e-2f1a-4c0e-9d52-0a7c1b6f4e11",
  "frames": [
    { "time": "2026-12-14T09:30:01.234Z", "deviceId": "BS-A1B2C3D4", "sensorType": "acceleration", "x": 0.12, "y": -9.81, "z": 0.05 }
  ]
}
```

- `idempotencyKey` is a string of 1 to 200 characters in the body. A header named `Idempotency-Key` is not read.
- `frames` holds 1 to 50,000 frames. The body may be up to 25 MB, and a body with more than 1,000,000 JSON tokens is refused with `413`.
- The key is unique across all recordings, not per recording. Use a UUID, never a counter.

### Answer

| Status | Body | Meaning |
|---|---|---|
| `201` | `{ "status": "ingested", "syncUploadId": "...", "counts": { ... } }` | The batch was written |
| `200` | `{ "status": "already_processed", "syncUploadId": "..." }` | The key was used before. Nothing was written and there are no `counts` |

`counts` has six numbers: `scalars`, `pressures` and `events` written; `invalid` for a frame of a known type that failed its checks; `unknown` for a frame whose `sensorType` is not known; `clamped` for a frame whose time was moved. An invalid or unknown frame is dropped and the request still succeeds, so read `counts` after every batch.

The key protects a retried request only. The same frames sent again under a new key are stored again.

## Frame formats

Every frame has `time` (ISO 8601 in UTC), `deviceId` and `sensorType`. A number may be `null`, which the API stores as empty, so one bad axis does not drop the frame. The API stores the numbers you send. It does not convert units.

**Units trap.** The table below states m/s². The device SDK reports `linearAcceleration` in g (see [Data formats and units](data-formats.md)). Send the SDK's numbers unchanged and they are stored as g, about ten times smaller than the same motion in m/s², and nothing warns you. Either multiply by 9.80665 before you send, or say what you sent in `sensorConfig.units`, for example `"units": { "linearAcceleration": "g" }`, so a reader of the recording knows. The API stores the label and does not check it.

### Scalar sensors

`x`, `y`, `z`, `w`, `heading`, `pitch` and `roll` are all optional numbers. Which of them a sensor type uses follows the SDK's output.

| `sensorType` | Fields used | Unit |
|---|---|---|
| `acceleration`, `gravity`, `linearAcceleration` | `x`, `y`, `z` | m/s². A device at rest reads about 9.81 on its upward axis |
| `gyroscope` | `x`, `y`, `z` | deg/s |
| `magnetometer` | `x`, `y`, `z` | µT |
| `gameRotation`, `rotation` | `x`, `y`, `z`, `w` (a unit quaternion), optionally `heading`, `pitch`, `roll` | The quaternion is unitless. The angles are as the SDK reports them; see [Data formats and units](data-formats.md) |
| `orientation` | `heading`, `pitch`, `roll` | As the SDK reports them; see [Data formats and units](data-formats.md) |
| `barometer`, `stepCounter` | `x` | See [Data formats and units](data-formats.md) |

The motion units are the ones BrilliantWear's sensor catalog states for the same sensors, and the API does not check them. The API accepts further sensor types that are not documented here. Record the units you send in `sensorConfig.units`.

<!-- doctest: json role=frame as=wearer target=mock,stack -->
```json
{ "time": "2026-12-14T09:30:01.234Z", "deviceId": "BS-A1B2C3D4", "sensorType": "rotation", "x": 0.1, "y": 0.2, "z": 0.3, "w": 0.9, "heading": 45.0, "pitch": 10.0, "roll": -5.0 }
```

### Pressure

<!-- doctest: json role=frame as=wearer target=mock,stack -->
```json
{
  "time": "2026-12-14T09:30:01.234Z",
  "deviceId": "BS-A1B2C3D4",
  "sensorType": "pressure",
  "scaledSum": 4.8,
  "normalizedSum": 0.6,
  "centerX": 0.48,
  "centerY": 0.52,
  "sensors": [
    { "position": { "x": 0.10, "y": 0.05 }, "rawValue": 1024, "scaledValue": 0.52, "normalizedValue": 0.31 }
  ]
}
```

The optional sums and centers are `scaledSum`, `normalizedSum`, `centerX`, `centerY`, `normalizedCenterX`, `normalizedCenterY`, `motionCenterX`, `motionCenterY`, `calibratedCenterX` and `calibratedCenterY`. `sensors` is required and holds 1 to 64 objects. Each object may have `position` (`x` and `y`), `rawValue`, `scaledValue`, `truncatedScaledValue`, `normalizedValue` and `weightedValue`. The API does not require a fixed count of sensors.

### Events

An event frame has `data`, an object, instead of numbers. The `sensorType` is one of `activity`, `stepDetector`, `tapDetector` or `deviceOrientation`.

<!-- doctest: json role=frame as=wearer target=mock,stack -->
```json
{ "time": "2026-12-14T09:30:02.100Z", "deviceId": "BS-A1B2C3D4", "sensorType": "activity", "data": { "walking": true, "still": false } }
```

The API does not check what is inside `data`.

### How a frame's time is treated

A frame inside the window from 30 seconds before the recording's `startedAt` (or its creation time when `startedAt` is empty) to 30 seconds after the request arrives keeps its time. Any other time, and any time that is not valid, is replaced by the arrival time and counted in `clamped`. Never earlier than 1 Jan 2024. To upload old data, create the recording with a `startedAt` at or before the first sample.

## Offline sync

A device that records without a connection can upload later in batches. Create the recording with the real `startedAt`, keep each batch with a stable `idempotencyKey` stored beside it, and send it to `POST /v1/recordings/<recording-id>/sync`. That route takes the same body and gives the same answers as `/ingest`. Batches may arrive in any order, because reads sort by time. After a dropped connection, resend the same batch with the same key: the answer is `already_processed` or `ingested`, never two copies, unless the storage quota is full (`402`) or the recording belongs to a research session that has closed (`409`), which are checked first. `GET /v1/recordings/<recording-id>/sync` lists the uploads for progress tracking.

## Close a recording

<!-- doctest: http as=wearer target=stack -->
```http
PATCH /v1/recordings/<recording-id>
Content-Type: application/json

{ "endedAt": "2026-12-14T09:45:00.000Z" }
```

The API sets `durationSeconds` from `startedAt` to `endedAt`. The same call can change `title` and `privacy`. A webhook subscriber hears `RECORDING_UPDATED`. See [Webhooks](webhooks.md).

## Read sensor data back

<!-- doctest: http as=wearer target=mock,stack id=read-back -->
```http
GET /v1/recordings/<recording-id>/sensor-data?type=acceleration&limit=10
```

<!-- doctest: check hook=sensor-data-params target=stack -->
| Parameter | Rule |
|---|---|
| `type` | A sensor type from this page. Leave out for all types. An unknown type returns `[]` |
| `deviceId` | Rows from one device |
| `from`, `to` | ISO 8601 bounds, inclusive |
| `limit` | 1 to 10,000, default 1,000 |
| `offset` | 0 or more |

The answer is a JSON array, newest first. Each row has `time`, `recording_id`, `device_id` and `source`, which is `scalar`, `pressure` or `event`.

- A scalar row adds `sensor_type`, `x`, `y`, `z`, `w`, `heading`, `pitch` and `roll`.
- A pressure row adds `scaled_sum`, `normalized_sum`, the center columns and `sensors`.
- An event row adds `event_type` and `data`.

When you leave out `type`, the API reads each of the three groups with your `limit` and `offset`, then merges them and keeps the newest `limit` rows. To page exactly, set `type`. An app that reads a person's recording sees pseudonymous device IDs, and needs the person's consent. See [Scopes and consent](scopes-and-consent.md).

## Run it

`examples/ingest-batch.mjs` creates a recording, ingests three acceleration frames twice with one key, and reads them back. It runs against the mock server, which has the same answer shapes as this page.

<!-- doctest: run bg frees=api ready="mock API on" -->
```bash
node examples/mock-api/server.mjs
```

<!-- doctest: run id=batch -->
```bash
node examples/ingest-batch.mjs
```

<!-- doctest: output of=batch target=mock -->
```text
created recording cf56b56e210face3fa7986adf (HTTP 201)
first ingest  HTTP 201 {"status":"ingested","syncUploadId":"cb56971ccfa48f279b330a1b8","counts":{"scalars":3,"pressures":0,"events":0,"invalid":0,"unknown":0,"clamped":0}}
second ingest HTTP 200 {"status":"already_processed","syncUploadId":"cb56971ccfa48f279b330a1b8"}
read back 3 rows (newest first):
  2026-12-14T13:20:23.873Z BS-A1B2C3D4 acceleration 0.14 -9.81 0.05
  2026-12-14T13:20:23.853Z BS-A1B2C3D4 acceleration 0.13 -9.81 0.05
  2026-12-14T13:20:23.833Z BS-A1B2C3D4 acceleration 0.12 -9.81 0.05
```

The second call returned `200` and no `counts`, which is the idempotency answer. The mock accepts any credential. Against `https://api.brilliantwear.com`, set `BW_API` and `BW_TOKEN` to your own access token.

## Limits

<!-- doctest: check hook=ingest-limits target=stack -->
| Limit | Value |
|---|---|
| Frames per request | 1 to 50,000 |
| Request body | 25 MB, and at most 1,000,000 JSON tokens |
| Uploads at once from one sender | 2. A third answers `429` |
| `idempotencyKey` | 1 to 200 characters, unique across the API |
| Pressure `sensors` per frame | 1 to 64 |
| `sensor-data` rows per call | 1 to 10,000 |
| Storage | Each plan has a quota. At the quota, ingest answers `402` |

## Errors

| Status | Code | Message or cause |
|---|---|---|
| 400 | `VALIDATION_ERROR` | `idempotencyKey` or `frames` missing or out of range. The first problem is in `message` |
| 402 | `PAYMENT_REQUIRED` | The person's storage quota is used up |
| 403 | `FORBIDDEN` | `Not your recording`, or `Missing required scope: RECORDINGS_WRITE` |
| 404 | `NOT_FOUND` | `Recording not found` |
| 409 | `session_closed` | The recording belongs to a research session that is closed |
| 413, 429, 503 | `payload_too_large`, `rate_limited`, `server_busy` | An upload limit. These use the nested error body described in [Errors](errors.md#the-nested-error-body) |

A read of a recording that does not exist answers `403 FORBIDDEN` with `Recording not found or access denied`, so a caller cannot tell a missing recording from a private one.

## Related

- [REST API overview](rest-api.md)
- [Scopes and consent](scopes-and-consent.md)
- [Devices API](devices-api.md)
- [Webhooks](webhooks.md)
- [Errors](errors.md)
