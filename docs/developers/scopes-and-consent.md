---
title: Scopes and consent
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/register-an-app.md
  - docs/developers/continue-with-brilliantwear.md
  - docs/developers/authentication.md
  - docs/developers/webhooks.md
  - docs/developers/errors.md
---

# Scopes and consent

A scope names a kind of access your app may ask for. Consent is a person's own yes to your app for a scope. To read a person's data your app needs both, and consent is checked on every request, so a withdrawal takes effect on the next call.

Scopes are written in upper case with underscores, for example `RECORDINGS_READ`, everywhere on the wire. The lower-case colon forms such as `recordings:read` are not accepted.

## Scopes your app can hold

You choose these when you [register an app](register-an-app.md). Scopes reserved for BrilliantWear's own apps are refused at registration with `403`, and this page leaves them out.

<!-- doctest: check hook=scopes-table target=stack -->
| Scope | What it lets your app do | Checked by the API |
|---|---|---|
| `RECORDINGS_READ` | Read recordings, sensor data, annotations and sync history. Read a device's recordings and stats | Registration scope, plus the person's consent for each recording |
| `RECORDINGS_WRITE` | Create, update and delete recordings. Ingest frames, sync, annotate and upload media. Register and update a device | Registration scope. Acts for the person behind an OAuth token |
| `RECORDINGS_STREAM` | Open the WebSocket that streams frames into a recording | Registration scope. Needs a paid plan on the person's account |
| `DEVICES_READ` | Read the person's devices | Registration scope. `RECORDINGS_READ` and `RECORDINGS_WRITE` also allow device reads |
| `PROFILE_READ` | Read the person's email address, whether it is verified, and their plan, from `GET /v1/oauth/userinfo`. Without it that call returns only `id` | Token scope |
| `EVENTS_WRITE` | Post events through the events route | Token scope |
| `STUDIES_READ`, `STUDIES_WRITE` | Appear in a consent that enrolls a person in a study | Study enrollment only |
| `WEBHOOKS_WRITE` | Recorded on the registration. Nothing checks it today. Webhook calls need a signed-in OWNER or ADMIN of your organization | Not enforced |
| `APPS_READ`, `APPS_WRITE` | Recorded on the registration. Nothing checks them today | Not enforced |

The API accepts a scope only if it is on the registration. An OAuth request for a scope outside the registration answers `403`. A call that needs a scope the registration lacks answers `403 FORBIDDEN` with `Missing required scope: RECORDINGS_READ`.

### Where scopes appear

| Place | Spelling |
|---|---|
| `scopes` when you register or update an app | Array of upper-case names |
| `scope` in the authorize request | Names separated by spaces or commas. An unknown name is dropped without an error |
| `scope` in the token answer | Names separated by spaces |
| `scopesGranted` when a person grants consent | Array of upper-case names. An unknown name answers `400` |

## How the consent gate works

A request that comes from an app is a request with an API key or an OAuth token. Before the API returns a person's recording, it checks both of these.

1. Your registration holds the scope the route needs.
2. The person who owns the recording has an active consent that names your app ID, lists that scope, has not expired, and covers the recording. A consent without a recording ID covers all of the person's recordings. A consent with a recording ID covers that recording only.

If step 2 fails the API answers `403`:

<!-- doctest: json role=response of=no-consent target=stack defer -->
```json
{
  "error": "CONSENT_REQUIRED",
  "message": "User consent for scope 'RECORDINGS_READ' is required to access this resource"
}
```

This is a hard gate: no role bypasses it for an app. A person who reads their own data with their own session needs no consent. OAuth approval is not consent: when a person approves your app on the consent screen, the API records the approval in its audit log, and the consent for data is a separate record.

What an app sees through the gate is reduced. A recording an app reads carries a pseudonymous `userId` and pseudonymous device IDs, and the same value for the same person each time. Whole-recording exports are refused to apps outside BrilliantWear with `403` and the message `Recording exports are not available to third-party apps`. Read sensor data with `GET /v1/recordings/<recording-id>/sensor-data` instead. See [Ingest recordings](ingest-recordings.md).

An API key names no person. To list one person's recordings with a key, pass their user ID, and that person must have consented to your app:

<!-- doctest: http as=none target=stack expect=403 id=no-consent -->
```http
GET /v1/recordings?userId=<user-id>
X-API-Key: bw_live_<your-api-key>
```

If the person has no active consent for your app the answer is `403 CONSENT_REQUIRED`, the same answer as for a user ID that does not exist.

## How a person grants and withdraws consent

The person does this with their own signed-in session. An app credential cannot grant consent on a person's behalf.

<!-- doctest: http as=wearer target=stack expect=201 recheck=no-consent:200 -->
```http
POST /v1/consent
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "appId": "<app-id>",
  "type": "ACCESS",
  "scopesGranted": ["RECORDINGS_READ"],
  "recordingId": "<recording-id>",
  "expiresAt": "2027-06-30T00:00:00.000Z"
}
```

`type` is `ACCESS` for your app. `scopesGranted` needs at least one scope. `recordingId` and `expiresAt` are optional: leave out `recordingId` to cover all recordings, and leave out `expiresAt` for no end date. `expiresAt` is ISO 8601 in UTC. The answer is `201` with the consent record.

| Call | Does |
|---|---|
| `GET /v1/consent` | Lists the person's active consents |
| `DELETE /v1/consent/<consent-id>` | Withdraws one consent and answers `204`. A consent that belongs to someone else answers `403`. One that is already withdrawn answers `404` |

A person can also see which apps hold consent and who has read their data through `GET /v1/privacy/access` and `GET /v1/privacy/access-log`, which the portal's Access page uses.

### What a withdrawal does

Withdrawal is immediate. The consent check reads the record on every request, with no cache. The next request from your app answers `403 CONSENT_REQUIRED`. If the person has no other active consent for your app, the API also revokes every OAuth token your app holds for that person, so a call with such a token answers `401 Invalid or expired access token` instead. An API key keeps working for other people and answers `403 CONSENT_REQUIRED` for this one.

If your app has a webhook for `CONSENT_GRANTED` or `CONSENT_REVOKED`, it learns of the change. See [Webhooks](webhooks.md).

## Limits

- A consent with an `expiresAt` in the past counts as no consent. An expiry sends no webhook.
- Scopes you drop from the registration stop working for new approvals. Tokens already issued keep the scopes they were issued with until they expire or are revoked.
- Consent is per app ID. A consent given to another app does not cover yours.

## Errors

| Status | Code | When |
|---|---|---|
| 403 | `CONSENT_REQUIRED` | No active consent covers this scope and recording for your app |
| 403 | `FORBIDDEN` | `Missing required scope: <scope>`, or `Recording not found or access denied` |
| 403 | `FORBIDDEN` | `Recording exports are not available to third-party apps` |
| 400 | `VALIDATION_ERROR` | A consent body with an unknown scope or type, or no scope |
| 404 | `NOT_FOUND` | A consent or an app that does not exist |

## Related

- [Register an app and get an API key](register-an-app.md)
- [Continue with BrilliantWear](continue-with-brilliantwear.md)
- [Authentication](authentication.md)
- [Webhooks](webhooks.md)
- [Errors](errors.md)
