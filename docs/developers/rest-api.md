---
title: REST API overview
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/authentication.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/devices-api.md
  - docs/developers/ingest-recordings.md
  - docs/developers/webhooks.md
  - docs/developers/rate-limits.md
  - docs/developers/errors.md
---

# REST API overview

The BrilliantWear REST API lives at `https://api.brilliantwear.com`. Every route is under `/v1`, bodies are JSON, times are ISO 8601 in UTC, and stored measurements are metric. Authenticate with a header; see [Authentication](authentication.md).

## Conventions

| Topic | Rule |
|---|---|
| Base URL | `https://api.brilliantwear.com`. The mock server in `examples/` uses `http://localhost:8787` |
| Version | The path starts with `/v1`. There is no version header |
| Body format | `Content-Type: application/json`. The two OAuth calls `POST /v1/oauth/token` and `POST /v1/oauth/revoke` also take `application/x-www-form-urlencoded` |
| Credentials | In a header only. See [Authentication](authentication.md) |
| Timestamps | ISO 8601 in UTC with a trailing `Z`, for example `2026-12-14T09:30:01.234Z` |
| IDs | Opaque strings. Do not parse them or rely on their length. A device ID is the device's serial number, for example `BS-A1B2C3D4` |
| Units | Stored and returned in metric. Conversion to imperial is your app's display choice. A sensor type's unit is in [Ingest recordings](ingest-recordings.md) and in [Data formats and units](data-formats.md) |
| Large numbers | A 64-bit counter, such as a storage byte count, is returned as a string |
| Browsers | The API answers cross-origin browser requests only for BrilliantWear's own sites. Call it from your server |
| Errors | `{ "error": "<CODE>", "message": "<text>" }`. See [Errors](errors.md) |
| Rate limits | 1,000 calls a minute by default, with `X-RateLimit-*` headers on the answers the limit counts. See [Rate limits](rate-limits.md) |

### Pagination

Two styles exist, and each route uses one.

| Style | Parameters | Answer | Used by |
|---|---|---|---|
| Page | `page` (from 1, default 1), `pageSize` (default 20, at most 100) | `{ "recordings": [...], "total": n, "page": n, "pageSize": n }` | `GET /v1/recordings` |
| Window | `limit` (1 to 10,000, default 1,000), `offset` (from 0) | A JSON array, newest first | `GET /v1/recordings/<recording-id>/sensor-data` |

Some lists have a fixed ceiling and no paging: `GET /v1/devices` returns at most 500 devices, and `GET /v1/devices/<device-id>/recordings` returns the 50 newest recordings. Keep values inside these ranges: out-of-range values are not guaranteed to answer `400`.

## Resource areas

Only the areas a third-party app can use are listed. A user session is a person who signed in. An OAuth token acts for one person. An API key acts for your app only.

| Area | Path | What it does | Who may call |
|---|---|---|---|
| Authentication | `/v1/auth` | Register, sign in, refresh, sign out, MFA, password reset | Open or user session |
| OAuth | `/v1/oauth` | Authorize, token, revoke, client details, userinfo | Open, except userinfo |
| WebSocket tickets | `/v1/ws-ticket` | Trade a header for a one-time WebSocket ticket | Any credential |
| Consent | `/v1/consent` | A person grants, lists and withdraws consent for an app | User session |
| Organizations | `/v1/organizations` | Create an organization, list and invite members | User session |
| App registrations | `/v1/app-registrations` | Register an app, change scopes and redirect URIs, rotate its API key | User session in the app's organization |
| Recordings | `/v1/recordings` | Create and close recordings, ingest frames, read sensor data, annotate, upload media | User session or OAuth token. An API key reads only, under consent |
| Devices | `/v1/devices` | Register, list and update a person's devices, with their recordings and stats | User session or OAuth token. Never an API key |
| Webhooks | `/v1/webhooks` | Register, list, update and deactivate webhook endpoints | User session of an OWNER or ADMIN |
| App list | `/v1/registry/apps` | The list of released apps. Needs no sign-in | Open |

The areas of the API that serve BrilliantWear's own apps, staff and billing are not part of the public surface and are not documented here.

## Machine-readable reference

[`docs/reference/openapi.json`](../reference/openapi.json) is an OpenAPI 3.0 file for the routes a third-party app or partner can call. It was generated on 14 Dec 2026 from the API's own route table, so every route in it exists. Load it into an API client or give it to an AI agent to get the list of routes, their methods, path parameters and areas. Besides the areas in the table above it lists the brand routes, a person's own privacy requests and relay sessions, which other pages describe.

It does not describe request or response bodies, query parameters, or which credential a route needs. The pages in this knowledge base are the reference for those, and where the file and a page differ, trust the page. The hosted API at `api.brilliantwear.com` does not serve an interactive reference or an OpenAPI document of its own (checked 14 Dec 2026).

## First request

You run this against the local mock server, which has no account, no network and no limits to hit. The mock accepts any `X-API-Key: bw_live_<anything>` or `Authorization: Bearer <anything>`. The real API checks the credential, the scopes and the person's consent.

Before you start, you need Node 18 or later and a copy of this repository.

1. Start the mock server in one terminal.

   <!-- doctest: run bg frees=api ready="mock API on" id=mock -->
   ```bash
   node examples/mock-api/server.mjs
   ```

   <!-- doctest: output of=mock target=mock -->
   ```text
   BrilliantWear mock API on http://127.0.0.1:8787 (limit 1000 calls per 60 s)
   ```

2. List the devices, in another terminal.

   <!-- doctest: run id=list -->
   ```bash
   curl -si -H 'Authorization: Bearer <access-token>' http://localhost:8787/v1/devices
   ```

   <!-- doctest: output of=list target=mock -->
   ```text
   HTTP/1.1 200 OK
   content-type: application/json; charset=utf-8
   content-length: 627
   x-ratelimit-limit: 1000
   x-ratelimit-remaining: 997
   x-ratelimit-reset: 55

   [{"id":"BS-A1B2C3D4","deviceType":"insole","deviceSide":"left","placement":"foot-left","status":"ACTIVE","isAuthentic":true,"model":null,"vendor":null,"platform":null,"hardwareRevision":null,"registeredAt":"2026-12-01T09:00:00.000Z","updatedAt":"2026-12-01T09:00:00.000Z","acquiredAt":"2026-12-01T09:00:00.000Z"},{"id":"BS-E5F6A7B8", ... }]
   ```

   Some header lines and the second device are left out here to keep it short.

   No `curl` (a plain Windows machine has none, or an old one)? The same call in Node 18 or later, with no install:

   <!-- doctest: skip reason="the same call as the curl block above, shown for readers without curl; it prints the status and the body" -->
   ```js
   const res = await fetch("http://localhost:8787/v1/devices", {
     headers: { Authorization: "Bearer <access-token>" },
   });
   console.log(res.status, await res.json());
   ```

   Save it as `list.mjs` and run `node list.mjs`. The body is JSON, so you do not need `jq` to read it.

3. Call again with a token in the URL and no header, to see the error body.

   <!-- doctest: run id=token-in-url -->
   ```bash
   curl -si 'http://localhost:8787/v1/devices?token=abc'
   ```

   <!-- doctest: output of=token-in-url target=mock -->
   ```text
   HTTP/1.1 401 Unauthorized
   content-type: application/json; charset=utf-8
   content-length: 60
   x-ratelimit-limit: 1000
   x-ratelimit-remaining: 996
   x-ratelimit-reset: 55

   {"error":"UNAUTHORIZED","message":"Authentication required"}
   ```

   The `?token=` query parameter is ignored, so the request has no credential. The real API answers the same body.

4. Stop the mock server with Ctrl+C. To create a recording and ingest frames next, run [examples/ingest-batch.mjs](../../examples/ingest-batch.mjs) and read [Ingest recordings](ingest-recordings.md).

## Limits

- An ingest request body may be up to 25 MB and up to 50,000 frames.
- A request over the rate limit answers `429`. See [Rate limits](rate-limits.md).
- The `GET /v1/devices` list stops at 500 devices.

## Errors

Every error uses the same JSON body. See [Errors](errors.md) for the codes and fixes.

## Related

- [Authentication](authentication.md)
- [Scopes and consent](scopes-and-consent.md)
- [Devices API](devices-api.md)
- [Ingest recordings](ingest-recordings.md)
- [Webhooks](webhooks.md)
- [Rate limits](rate-limits.md)
- [Errors](errors.md)
