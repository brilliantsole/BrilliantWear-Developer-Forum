# Examples

Runnable examples for the developer pages in `docs/`. Every example needs Node 18 or later and has no dependencies to install. The REST examples run against the local mock server, so no account and no network are needed.

Start the mock server in one terminal. It listens on `http://127.0.0.1:8787` and keeps everything in memory.

```bash
node examples/mock-api/server.mjs
```

The mock accepts any `X-API-Key: bw_live_<anything>` or any `Authorization: Bearer <anything>`. The real API checks the credential, the scopes and the person's consent; the mock checks none of them. Set `MOCK_LIMIT` to the number of calls allowed per window (default 1000) and `MOCK_WINDOW_SECONDS` to the window length (default 60) to see the `429` answer.

| File | What it shows | Run it |
|---|---|---|
| `mock-api/server.mjs` | A local stand-in for recordings, ingest, sensor data, devices and webhook registration, with rate-limit headers and the real error body | `node examples/mock-api/server.mjs` |
| `ingest-batch.mjs` | Create a recording, ingest three acceleration frames twice with one `idempotencyKey`, read them back | `node examples/ingest-batch.mjs` (mock server running) |
| `oauth-pkce.mjs` | PKCE verifier and S256 challenge, checked against the RFC 7636 appendix B test vector, and the authorize URL for "Continue with BrilliantWear" | `node examples/oauth-pkce.mjs` |
| `webhook-verify.mjs` | Verify an `X-BW-Signature` header against a payload signed in the same script, and serve a receiver with `node:http` | `node examples/webhook-verify.mjs` |

Pages that use these files: [Ingest recordings](../docs/developers/ingest-recordings.md), [Continue with BrilliantWear](../docs/developers/continue-with-brilliantwear.md), [Webhooks](../docs/developers/webhooks.md), [REST API](../docs/developers/rest-api.md).
