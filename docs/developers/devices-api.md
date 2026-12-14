---
title: Devices API
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/rest-api.md
  - docs/developers/authentication.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/ingest-recordings.md
  - docs/developers/errors.md
---

# Devices API

The devices routes register a wearable to a person, list the devices a person owns, and read a device's recordings and statistics. They act for a person: use a user access token or an OAuth token, never an API key.

## Who a request acts for

<!-- doctest: check hook=device-credentials target=stack -->
| Credential | Acts for | Needs |
|---|---|---|
| User access token | The person who signed in | Nothing more |
| OAuth token | The person who approved your app | To read: `DEVICES_READ`, `RECORDINGS_READ` or `RECORDINGS_WRITE`. To change anything: `RECORDINGS_WRITE` |
| API key | Nobody | Always `403`: `Devices belong to a person: use a user session or an OAuth token, not an API key` |

Some routes are narrower for an OAuth token.

| Route | OAuth token |
|---|---|
| `GET /v1/devices/<device-id>/recordings`, `GET /v1/devices/<device-id>/stats` | Needs `RECORDINGS_READ` |
| `DELETE /v1/devices/<device-id>` (release a device) | Refused. Only a signed-in person releases a device |
| Pairs: `POST /v1/devices/pairs`, `DELETE /v1/devices/pairs/<pair-id>`. Transfers: `POST`, `PATCH` and `GET` on `/v1/devices/<device-id>/transfer`, `GET /v1/devices/<device-id>/transfer/history`, `GET /v1/devices/transfers/pending`. `GET /v1/devices/hierarchy` | Refused. Signed-in people only |

Other `/v1/devices` routes serve BrilliantWear's own apps. They are not documented or supported for third-party use.

## List and read devices

<!-- doctest: http as=wearer target=mock,stack id=devices -->
```http
GET /v1/devices
Authorization: Bearer <access-token>
```

The answer is a JSON array of the devices the person owns now, newest first, at most 500. `GET /v1/devices/<device-id>` returns one device, or `404 NOT_FOUND` with `Device not found` when the person does not own it.

| Field | Meaning |
|---|---|
| `id` | The device's serial number |
| `deviceType` | `insole`, `generic` or another value. Ignore a value you do not know |
| `deviceSide` | `left`, `right` or `null` |
| `placement` | Where the device is worn, or `null` |
| `status` | `ACTIVE`, `INACTIVE`, `TRANSFERRED` or `DEREGISTERED` |
| `isAuthentic` | `true` when the serial number is in BrilliantWear's registry of manufactured devices |
| `model`, `vendor`, `platform`, `hardwareRevision`, `size` | The hardware description, each a string or `null` |
| `currentFirmwareVersion` | The `firmwareVersion` last sent for the device, or `null` |
| `registeredAt`, `updatedAt` | ISO 8601 UTC |
| `acquiredAt` | When this person became the owner. Only in the list |

The object carries more fields than these. Ignore fields you do not recognize.

## Register a device

<!-- doctest: http as=wearer target=stack expect=201 capture="device-id=$.id" -->
```http
POST /v1/devices
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "id": "BS-A1B2C3D4",
  "deviceType": "insole",
  "deviceSide": "left",
  "placement": "foot-left"
}
```

<!-- doctest: check hook=device-register-rules target=stack -->
| Field | Required | Rule |
|---|---|---|
| `serialNumber` or `id` | One of them | 1 to 100 characters. If you send both they must be equal |
| `deviceType` | Yes | `insole` for an insole, otherwise `generic`. Other values exist and are not documented here |
| `deviceSide` | No | `left` or `right` |
| `placement` | No | `foot-left`, `foot-right`, `wrist-left`, `wrist-right`, `ankle-left` or `ankle-right`. Other values exist and are not documented here |
| `model`, `vendor` | No | Up to 100 characters |
| `platform` | No | Up to 40 characters |
| `hardwareRevision` | No | Up to 64 characters |
| `firmwareVersion` | No | Up to 64 characters, such as `4.38.4`. A leading `v` is dropped |

A hardware field you leave out (`model`, `vendor`, `platform`, `hardwareRevision` or `firmwareVersion`) keeps its stored value. `deviceSide` and `placement` are replaced by what you send, so leaving one out clears it. An unknown serial number is added as a device that is not authentic.

| Status | Meaning |
|---|---|
| `201` | The device is registered to the person. The body is the device |
| `409 CONFLICT` | `You already own this device`: the person already owns it, and the values you sent were still applied. Treat it as registered |
| `409 CONFLICT` | `Device is already registered to another user`. Nothing changed |
| `400 VALIDATION_ERROR` | A field broke its rule. `message` names the first one |

When a person registers a device through a third-party app, the API does not release any other device they own of the same type and side.

## Update a device

`PATCH /v1/devices/<device-id>` takes `placement` and any of the hardware fields above. `placement` accepts the registration values and also `left foot`, `right foot` and `other`. `null` clears it. Send at least one field, or the answer is `400` with `Nothing to update`. Only the owner may update; anyone else gets `404`.

## Recordings and statistics

<!-- doctest: http as=wearer target=stack -->
```http
GET /v1/devices/<device-id>/recordings
```

Returns up to 50 of the device's recordings, newest first. Each has `id`, `title`, `privacy`, `startedAt`, `endedAt`, `durationSeconds` (seconds) and `createdAt`.

<!-- doctest: http as=wearer target=stack id=stats -->
```http
GET /v1/devices/<device-id>/stats
```

<!-- doctest: json role=response of=stats target=stack -->
```json
{ "recordingCount": 12, "totalDurationSeconds": 5400, "lastActiveAt": "2026-12-14T09:30:00.000Z" }
```

`lastActiveAt` is the start of the latest recording, or `null`. Both routes cover the person's own recordings. For an OAuth token, recordings that belong to a research session an organization runs are left out.

## Run it

The mock server answers `GET /v1/devices` with two fixed insoles. See [REST API overview](rest-api.md#first-request) for the command and its output. The other routes on this page need your own account.

## Limits

- `GET /v1/devices` returns at most 500 devices and has no paging.
- `GET /v1/devices/<device-id>/recordings` returns at most 50 recordings.
- The default rate limit of 1,000 calls a minute applies. See [Rate limits](rate-limits.md).

## Errors

| Status | Code | When |
|---|---|---|
| 401 | `UNAUTHORIZED` | No or bad credential |
| 403 | `FORBIDDEN` | An API key, a missing scope, or a route that only a signed-in person may use |
| 404 | `NOT_FOUND` | `Device not found`: the device does not exist or the person does not own it |
| 409 | `CONFLICT` | The two registration conflicts above |
| 400 | `VALIDATION_ERROR` | A field broke its rule |

## Related

- [REST API overview](rest-api.md)
- [Authentication](authentication.md)
- [Scopes and consent](scopes-and-consent.md)
- [Ingest recordings](ingest-recordings.md)
- [Errors](errors.md)
