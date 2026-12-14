---
title: Rate limits
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/rest-api.md
  - docs/developers/authentication.md
  - docs/developers/ingest-recordings.md
  - docs/developers/errors.md
  - docs/developers/relay-websocket.md
  - docs/developers/mcp-server.md
---

# Rate limits

Every route allows 1,000 requests in a 60-second window, counted per client IP address on most routes and per person on the upload routes. When you go over, the API answers `429` with a `Retry-After` header in seconds. Wait that long, then try again.

## The default limit

<!-- doctest: check hook=rate-limit-default target=stack -->
| Property | Value |
|---|---|
| Limit | 1,000 requests |
| Window | 60 seconds |
| Counted per | The client IP address on most routes. A person (or your app, for an API key) on routes that sign you in first: ingest and sync |
| IPv6 | An IPv6 client counts by its /64 network, so changing the last 64 bits does not give a new allowance |

The limit runs before most routes read your credential, so on those routes it counts the address your calls come from, not your API key. Servers that share one outbound address share one allowance. If several of your services call from the same address, count them together.

## Headers

Answers carry these headers, errors included, once the API has counted the request. An answer sent before the count has none: a path that does not exist, and on ingest and sync a refused credential, a refused scope, a third upload at once, or a busy API.

<!-- doctest: check hook=rate-limit-headers target=stack -->
| Header | Meaning |
|---|---|
| `X-RateLimit-Limit` | The limit for this route in this window |
| `X-RateLimit-Remaining` | Requests left in the window |
| `X-RateLimit-Reset` | Seconds until the window resets |
| `Retry-After` | On a `429` only. Seconds to wait |

Header names are case-insensitive. The API sends them in lower case.

The `429` body is the usual error body:

<!-- doctest: json role=sample -->
```json
{ "error": "TOO_MANY_REQUESTS", "message": "Too many requests. Please try again in 1 minute." }
```

The time in `message` follows the window of the route that limited you.

## Tighter limits on some routes

A few routes replace the default with a lower limit, counted per client IP address unless the table says otherwise.

<!-- doctest: check hook=rate-limit-routes target=stack -->
| Route | Limit |
|---|---|
| `POST /v1/auth/login` | 60 per 10 minutes. After 10 failed sign-ins for one email address in 15 minutes the account is locked. See [Authentication](authentication.md#lockout) |
| `POST /v1/auth/register`, `POST /v1/auth/verify-email/resend`, `POST /v1/auth/forgot-password`, `POST /v1/auth/reset-password` | 20 per hour each |
| `GET /v1/auth/verify-email/<token>` | 60 per hour |
| `POST /v1/ws-ticket` | 120 per minute |
| `POST /v1/organizations/<org-id>/members/invite` | 30 per hour |

Some limits count something other than requests.

| What | Limit | Answer |
|---|---|---|
| Wrong MFA codes | 5 in 15 minutes per account | `429` |
| Wrong current password on a password change | 5 in 15 minutes per account | `429` |
| Uploads in flight on ingest and sync, per sender | 2 at a time | `429`, with a retry hint of 2 seconds in the nested error body |
| Large uploads when the API is busy | n/a | `503`, with a retry hint of 5 seconds in the nested error body |

The upload answers use the nested error body in [Errors](errors.md#the-nested-error-body): `{ "error": { "code": "rate_limited", "message": "...", "retryAfterMs": 2000 } }`.

## Other limits

WebSocket and relay connections have their own limits on connections, message size and message rate, and close with their own codes. They are not part of the REST window. See [Relay WebSocket reference](relay-websocket.md). The developer MCP server has its own per-token limit: see [Developer MCP server](mcp-server.md#limits).

## How to back off

1. On `429` or `503`, stop sending to that route.
2. Wait for `Retry-After` seconds. If there is no header, wait 500 ms, then double each time.
3. Add a little random delay so your clients do not retry together. Never wait less than `Retry-After`.
4. Give up after a few attempts, and surface the error.
5. Retry an upload only with the same `idempotencyKey` as the first try. See [Ingest recordings](ingest-recordings.md).

<!-- doctest: js mode=module append=backoff-demo id=backoff defer timeout=30 -->
```js
// Retry on 429 and 503. Wait for Retry-After when the API sends it, otherwise back off exponentially.
export async function fetchWithBackoff(url, init = {}, { retries = 5, baseMs = 500 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, init);
    if ((res.status !== 429 && res.status !== 503) || attempt >= retries) return res;
    const retryAfter = Number(res.headers.get('retry-after')); // seconds
    const waitMs = retryAfter > 0 ? retryAfter * 1000 : baseMs * 2 ** attempt;
    const jitter = Math.random() * 250; // spread clients out, never wait less than Retry-After
    await new Promise((r) => setTimeout(r, waitMs + jitter));
  }
}
```

### Try it

Start the mock server with a limit of 3 calls in a 3-second window, then spend the limit.

<!-- doctest: run bg frees=api ready="mock API on" id=limited-mock env=MOCK_LIMIT=3,MOCK_WINDOW_SECONDS=3 -->
```bash
MOCK_LIMIT=3 MOCK_WINDOW_SECONDS=3 node examples/mock-api/server.mjs
```

<!-- doctest: output of=limited-mock target=mock -->
```text
BrilliantWear mock API on http://127.0.0.1:8787 (limit 3 calls per 3 s)
```

<!-- doctest: run id=spend -->
```bash
for i in 1 2 3; do curl -s -o /dev/null -w "%{http_code} " -H 'Authorization: Bearer <access-token>' http://localhost:8787/v1/devices; done; echo
curl -si -H 'Authorization: Bearer <access-token>' http://localhost:8787/v1/devices
```

<!-- doctest: output of=spend target=mock -->
```text
200 200 200
HTTP/1.1 429 Too Many Requests
content-type: application/json; charset=utf-8
content-length: 90
x-ratelimit-limit: 3
x-ratelimit-remaining: 0
x-ratelimit-reset: 2
retry-after: 2

{"error":"TOO_MANY_REQUESTS","message":"Too many requests. Please try again in 1 minute."}
```

The mock's message text is fixed. The real text names the window of the route. A short script that calls the snippet against the mock and prints each wait printed this:

<!-- doctest: output of=backoff target=mock defer -->
```text
HTTP 429, waiting 2046 ms (attempt 1 of 5)
final answer: HTTP 200
```

Stop the mock server with Ctrl+C.

## Limits

- The default is 1,000 requests per 60 seconds. The mock server's `MOCK_LIMIT` and `MOCK_WINDOW_SECONDS` change only the mock.
- Limits can change. Read `X-RateLimit-Limit` instead of hard-coding the number.

## Errors

| Status | Code | Meaning |
|---|---|---|
| 429 | `TOO_MANY_REQUESTS` | A window limit. Wait `Retry-After` seconds |
| 429 | `rate_limited` (nested body) | Too many uploads at once. Wait about 2 seconds |
| 503 | `server_busy` (nested body) | The API is busy with large uploads. Wait about 5 seconds |

## Related

- [REST API overview](rest-api.md)
- [Authentication](authentication.md)
- [Ingest recordings](ingest-recordings.md)
- [Errors](errors.md)
- [Relay WebSocket reference](relay-websocket.md)
- [Developer MCP server](mcp-server.md)
