---
title: API errors
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/rest-api.md
  - docs/developers/authentication.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/rate-limits.md
---

# API errors

An error answer carries an HTTP status and a JSON body with two fields: `error`, a stable upper-case code, and `message`, text for a person. Branch on the status and `error`, never on `message`.

<!-- doctest: json role=response of=no-credential-curl target=mock defer -->
```json
{ "error": "UNAUTHORIZED", "message": "Authentication required" }
```

That is the real body for a request with no credential. The mock server in `examples/` answers it the same way, and you can reproduce it:

<!-- doctest: run id=no-credential-curl needs=api -->
```bash
curl -s http://localhost:8787/v1/devices
```

<!-- doctest: output of=no-credential-curl target=mock -->
```text
{"error":"UNAUTHORIZED","message":"Authentication required"}
```

## Error body shapes

### The standard body

`{ "error": "<CODE>", "message": "<text>" }`. A few errors add fields. A request body that the framework's schema check rejects has `"error": "VALIDATION_ERROR"`, `"message": "Request validation failed"` and a `details` array.

### The nested error body

Upload limits on ingest, and the phone-to-cloud routes that BrilliantWear's own apps use, answer with the code inside an object:

<!-- doctest: json role=sample -->
```json
{ "error": { "code": "rate_limited", "message": "At most 2 uploads at a time", "retryAfterMs": 2000 } }
```

`code` is lower case, and `retryAfterMs` is how long to wait in milliseconds, or `0` when waiting will not help. Check whether `error` is a string or an object before you read it.

### Framework errors

A request the web framework refuses before the API sees it, such as a body that is not valid JSON, answers with the framework's status, `error` set to its error code or `REQUEST_ERROR`, and a `message`. A route that does not exist answers the framework's own body: `{ "message": "Route GET:/v1/nope not found", "error": "Not Found", "statusCode": 404 }`.

## Codes

<!-- doctest: check hook=errors-table target=stack -->
| Status | `error` | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | A field is missing, the wrong type or out of range. `message` names the first problem |
| 400 | `DATABASE_ERROR` | The request could not be completed. `message` has no detail |
| 401 | `UNAUTHORIZED` | No credential, a bad one, or an expired one |
| 402 | `PAYMENT_REQUIRED` | The person's storage quota is used up, so ingest stops until they free space or change plan |
| 403 | `FORBIDDEN` | The credential is valid but may not do this: a missing scope, a missing role, or a route for signed-in people only |
| 403 | `CONSENT_REQUIRED` | The person has not consented to your app for this scope and recording |
| 404 | `NOT_FOUND` | The thing does not exist, or is not visible to you |
| 409 | `CONFLICT` | A duplicate, such as a device already registered or an organization slug in use |
| 409 | `session_closed` | The recording belongs to a research session that no longer takes data |
| 413 | `PAYLOAD_TOO_LARGE`, `payload_too_large` | The body is too large |
| 423 | `ACCOUNT_LOCKED` | Too many failed sign-ins for this email address |
| 429 | `TOO_MANY_REQUESTS` | A rate limit. See [Rate limits](rate-limits.md) |
| 429 | `rate_limited` | Too many uploads at once. Nested body |
| 500 | `INTERNAL_ERROR` | An unexpected failure. Retry once, then report it |
| 500 | `DATABASE_ERROR` | An unexpected storage failure |
| 503 | `TRANSACTION_TIMEOUT` | The server was busy, nothing was saved, retry |
| 503 | `server_busy` | Large uploads are queued. Wait for the hint. Nested body |

Other codes exist for specific features. Treat an unknown code by its HTTP status.

## Cause and fix

| You see | Cause | Fix |
|---|---|---|
| `401` `Authentication required` | No credential, or the token is in the URL | Send `Authorization` or `X-API-Key`. See [Authentication](authentication.md) |
| `401` `Invalid API key` | The key is wrong, was rotated, or the app is switched off | Use the current key, or turn the app on |
| `401` `Invalid or expired access token` | A token that has expired or been revoked | Refresh it, or send the person through sign-in again |
| `401` `Session revoked` | The person signed out everywhere | Sign in again |
| `401` `MFA_REQUIRED` | The account has MFA on and `totpCode` was not sent | Add `totpCode` to the sign-in body |
| `403` `Missing required scope: <scope>` | The app registration lacks the scope | Add it in the registration. See [Scopes and consent](scopes-and-consent.md) |
| `403` `Devices belong to a person: use a user session or an OAuth token, not an API key` | An API key called a person-bound route | Use an OAuth token |
| `403` `CONSENT_REQUIRED` | No active consent for your app | Ask the person to grant it. See [Scopes and consent](scopes-and-consent.md) |
| `403` `Recording not found or access denied` | The recording does not exist or is not readable by you | Check the ID and the consent |
| `403` `This action requires a signed-in user` | A route for people only, called with an app credential | Call it with the person's own access token |
| `403` `Not your recording` | The recording belongs to another person | Ingest only into recordings you created |
| `404` `Recording not found` | The ID is wrong, on a write route | Check the ID |
| `400` `Required` | A required field is missing | Add it. The body of the request is in [Ingest recordings](ingest-recordings.md) |
| `400` `redirect_uri is not registered for this client` | The redirect URI is not on the registration | Register it, character for character. See [Continue with BrilliantWear](continue-with-brilliantwear.md) |
| `409` `You already own this device` | The person owns the device. Your values were still applied | Treat it as registered |
| `402` `Storage quota exceeded ...` | The person's quota is full | Stop ingesting, and tell the person |
| `413` | The body is over 25 MB or has more than 1,000,000 JSON tokens | Send smaller batches |
| `423` `ACCOUNT_LOCKED` | Ten failed sign-ins in 15 minutes | Wait for the window to end |
| `429` | A limit | Wait `Retry-After` seconds, then back off. See [Rate limits](rate-limits.md) |
| `500` | A fault on the API's side | Retry once with the same `idempotencyKey` if it was an upload, then report it with the time of the call |

## Limits

- Messages are English text for people. They can change, and a `message` can differ between routes for the same code.
- A read of a recording that does not exist answers `403 FORBIDDEN`, not `404`, so a caller cannot probe for private recordings. A write to one answers `404`.
- Keep query values inside the documented ranges. A value outside a range on some read routes does not answer a clean `400`.

## Related

- [REST API overview](rest-api.md)
- [Authentication](authentication.md)
- [Scopes and consent](scopes-and-consent.md)
- [Rate limits](rate-limits.md)
