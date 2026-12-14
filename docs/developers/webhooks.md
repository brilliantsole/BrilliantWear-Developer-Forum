---
title: Webhooks
audience: [build, ai]
product: webhooks
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/register-an-app.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/ingest-recordings.md
  - docs/developers/rest-api.md
  - docs/developers/errors.md
---

# Webhooks

A webhook is an HTTPS address on your server that BrilliantWear calls when a recording or a consent changes. Each call is a signed JSON `POST`. Verify the `X-BW-Signature` header against the raw body, answer with any `2xx`, and expect the same delivery more than once.

## Before you start

- A registered app. See [Register an app and get an API key](register-an-app.md). The webhook belongs to the app.
- A person signed in as an OWNER or ADMIN of the app's organization. An API key or an OAuth token cannot manage webhooks.
- A public `https://` address with a valid certificate. The API refuses `http://`, `localhost` and addresses on private, loopback or link-local networks.
- Node 18 or later to run the example.

## Steps

1. Register the endpoint. `events` lists the events you want.

   <!-- doctest: run id=register needs=api -->
   ```bash
   curl -s -X POST -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' \
     -d '{"appId":"<app-id>","url":"https://example.com/hook","events":["RECORDING_CREATED","RECORDING_UPDATED"]}' \
     http://localhost:8787/v1/webhooks
   ```

   This command runs against the local mock server. Against the real API the address is `https://api.brilliantwear.com/v1/webhooks`.

   <!-- doctest: output of=register target=mock -->
   ```json
   {"id":"c639cb88b84aba4ad8d01ecac","appId":"<app-id>","url":"https://example.com/hook","events":["RECORDING_CREATED","RECORDING_UPDATED"],"isActive":true,"createdAt":"2026-12-14T13:26:52.930Z","updatedAt":"2026-12-14T13:26:52.930Z","secret":"mock-webhook-secret-58ebf954"}
   ```

2. Copy `secret` now. It is shown once and the API keeps only an encrypted copy. The real secret is 64 hexadecimal characters. In these docs it is written `<webhook-secret>`.

3. Receive the call. Read the body as text, exactly as it arrives, before you parse any JSON. Re-encoding the JSON changes the bytes and breaks the signature.

4. Verify the signature. The API computes the HMAC-SHA256 of the raw body, with your secret as the key, and sends it as lower-case hexadecimal with the prefix `sha256=`.

   <!-- doctest: js mode=module append=webhook-verify -->
   ```js
   import { createHmac, timingSafeEqual } from 'node:crypto';

   export function verify(rawBody, header, secret) {
     const expected = 'sha256=' + createHmac('sha256', secret).update(rawBody).digest('hex');
     const a = Buffer.from(String(header));
     const b = Buffer.from(expected);
     return a.length === b.length && timingSafeEqual(a, b);
   }
   ```

   Use the secret string as it was returned. Do not decode it from hexadecimal. The signed text is the whole body, including `timestamp`. There is no separate timestamp header.

5. Answer `2xx` within 10 seconds, then do your work. Any other answer, or no answer in time, makes the API retry.

6. Skip a delivery you already handled, and reject one whose `timestamp` differs from your server's clock by more than 5 minutes. `id` is the same in every attempt of one delivery. `timestamp` is the time of that attempt and signed, so it changes with each retry.

The runnable example [examples/webhook-verify.mjs](../../examples/webhook-verify.mjs) signs a sample delivery and verifies it, and can serve a receiver with `node:http`.

## Result

The self-test signs a payload and checks it four ways. This is the output of `node examples/webhook-verify.mjs`:

<!-- doctest: output cmd="node examples/webhook-verify.mjs" -->
```text
PASS: valid signature -> verify() = true
PASS: body changed by one word -> verify() = false
PASS: wrong secret -> verify() = false
PASS: missing header -> verify() = false
X-BW-Signature: sha256=187fdc861eae6f9dccef479815b58b73f36c48cda7ac84b6167b390818821849
```

To see a receiver answer, start it in one terminal and send a signed and a tampered delivery from another.

<!-- doctest: run bg ready="receiver on" id=receiver -->
```bash
node examples/webhook-verify.mjs --serve
```

<!-- doctest: run id=send -->
```bash
node examples/webhook-verify.mjs --send
```

<!-- doctest: output of=send target=mock -->
```text
signed   -> HTTP 200
tampered -> HTTP 401
```

The receiver printed:

<!-- doctest: output of=receiver target=mock wait=3 -->
```text
receiver on http://127.0.0.1:8790/webhook
RECORDING_UPDATED c-demo-delivery-1 -> 200 handled RECORDING_UPDATED
RECORDING_UPDATED c-demo-delivery-1 -> 401 bad signature
```

## Events

<!-- doctest: check hook=webhook-events target=stack -->
| Event | Sent when | Payload fields |
|---|---|---|
| `RECORDING_CREATED` | A recording is created | `recordingId`, `userId`, `createdAt`, `startedAt`, `endedAt`, `updatedAt` |
| `RECORDING_UPDATED` | A recording changes: renamed, closed (`endedAt` set), filed to a team, or its live stream ends. There is no "completed" event: look for a non-null `endedAt` | Same as above |
| `RECORDING_DELETED` | A recording is deleted. Remove any copy you hold | Same as above, plus `deletedAt` |
| `CONSENT_GRANTED` | A person gives your app consent, or adds to it | `consentId`, `appId`, `userId`, `grantedAt`, and `recordingId` for a consent for one recording |
| `CONSENT_REVOKED` | A person withdraws or narrows consent to your app, or erases their account. Expiry sends nothing | `consentId`, `appId`, `userId`, `revokedAt`, and `recordingId` for a consent for one recording |

`userId` is the pseudonymous ID you get when you read the recording with your app's credentials. It is never the BrilliantWear user ID. A payload holds IDs and timestamps only: no sensor data, titles, names or email addresses. To get the data, call the API with your credentials. See [Ingest recordings](ingest-recordings.md#read-sensor-data-back).

Who receives an event:

- A recording event goes only to an app that holds `RECORDINGS_READ` and has the person's active, unexpired consent covering that recording. The API checks this again before every attempt, so a retry stops when the person withdraws consent. `RECORDING_DELETED` is the exception, so you can still remove your copy.
- A consent event goes only to the app the consent is for.

The registration call also accepts other event names. Only the events in this table are sent and documented here. A registration with a name the API does not know answers `400`.

## Delivery format

<!-- doctest: skip reason="a request the API sends to your endpoint: it delivers only over https to a public address, which the local mock and test stack cannot offer" -->
```http
POST /hook HTTP/1.1
Content-Type: application/json
User-Agent: BrilliantWear-Webhook/1
X-BW-Event: RECORDING_UPDATED
X-BW-Delivery: <delivery-id>
X-BW-Signature: sha256=<signature>
```

<!-- doctest: json role=sample -->
```json
{
  "id": "<delivery-id>",
  "event": "RECORDING_UPDATED",
  "payload": {
    "recordingId": "<recording-id>",
    "userId": "<pseudonymous-user-id>",
    "createdAt": "2026-12-14T09:00:00.000Z",
    "startedAt": "2026-12-14T09:00:00.000Z",
    "endedAt": "2026-12-14T09:30:00.000Z",
    "updatedAt": "2026-12-14T09:30:01.000Z"
  },
  "timestamp": "2026-12-14T09:30:02.000Z"
}
```

`X-BW-Delivery` equals `id`. Treat delivery as at least once: the same `id` can arrive again, for example when your `2xx` was lost on the way. Order is not guaranteed across events.

## Retries and failures

A delivery succeeds on the first `2xx`. A `3xx` is a failure, because redirects are not followed. A connection error, a certificate error, a timeout after 10 seconds, or any other status is a failure and is retried.

| Attempt | Sent |
|---|---|
| 1 | Immediately |
| 2 | 1 minute after attempt 1 failed |
| 3 | 5 minutes after attempt 2 failed |
| 4 | 30 minutes after attempt 3 failed |
| 5 | 2 hours after attempt 4 failed |
| 6 | 12 hours after attempt 5 failed |

After the sixth failure the delivery is dead-lettered: no more attempts, and the API has no call to send it again. These stop at once, without retries:

- The address can never be delivered to: not `https`, a name that does not exist, or a host that resolves to a non-public address. The address is checked again on every attempt, not only at registration.
- The reason to deliver is gone: the person withdrew the consent behind a recording event.

If you need to catch up after an outage, read the recordings you are allowed to read.

## Manage webhooks

<!-- doctest: check hook=webhook-routes target=stack -->
| Call | Does |
|---|---|
| `GET /v1/webhooks?appId=<app-id>` | Lists the app's webhooks. `OWNER`, `ADMIN` or `MEMBER` of the organization. The secret is never returned |
| `PATCH /v1/webhooks/<webhook-id>` | Changes `url`, `events` or `isActive`. OWNER or ADMIN |
| `DELETE /v1/webhooks/<webhook-id>` | Deactivates the webhook and answers `204`. OWNER or ADMIN |

There is no call to change a secret. To rotate it, register a second webhook, make your receiver accept either secret, then delete the first.

## Limits

- A delivery has 10 seconds to answer.
- A delivery is tried 6 times over about 14 and a half hours.
- The API keeps the first 1,000 characters of your answer for its own delivery log.

## If it does not work

**Cause: the signature never matches.** You verified a parsed and re-serialized body, or decoded the secret from hexadecimal. **Fix:** hash the raw text, and use the secret string as given.

**Cause: registration answers `400` "Webhook URL must use https://".** **Fix:** use an `https://` address. The same message family covers `localhost` and private addresses.

**Cause: registration answers `403`.** You called with an API key or an OAuth token, or you are not an OWNER or ADMIN of the app's organization. **Fix:** call as a signed-in OWNER or ADMIN.

**Cause: no deliveries arrive.** The app lacks `RECORDINGS_READ`, the person has not consented to the app, the webhook is not subscribed to that event, or `isActive` is `false`. **Fix:** check each; see [Scopes and consent](scopes-and-consent.md).

**Cause: a delivery arrives twice.** Delivery is at least once. **Fix:** remember each `id`.

## Related

- [Register an app and get an API key](register-an-app.md)
- [Scopes and consent](scopes-and-consent.md)
- [Ingest recordings](ingest-recordings.md)
- [REST API overview](rest-api.md)
- [Errors](errors.md)
