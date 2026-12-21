# Examples

Runnable examples for the developer pages in `docs/`. The REST and PKCE examples need Node 18 or later and nothing to install. The REST examples run against the local mock server, so no account and no network are needed.

Start the mock server in one terminal. It listens on `http://127.0.0.1:8787` and keeps everything in memory.

<!-- doctest: run bg frees=api ready="mock API on" -->
```bash
node examples/mock-api/server.mjs
```

The mock accepts any `X-API-Key: bw_live_<anything>` or any `Authorization: Bearer <anything>`. The real API checks the credential, the scopes and the person's consent; the mock checks none of them. Set `MOCK_LIMIT` to the number of calls allowed per window (default 1000) and `MOCK_WINDOW_SECONDS` to the window length (default 60) to see the `429` answer.

The examples use fixed local ports: 8787 for the mock API, 8788 for the mock relay and 8789 for the Web Bluetooth page. On a shared machine, or when one is already taken, set `MOCK_PORT` for the mock API or `PORT` for the mock relay, or pass the base address as the script's argument. The relay scripts default to `127.0.0.1:8788`, so point them at the new address when you move the relay.

| File | What it shows | Run it |
|---|---|---|
| `mock-api/server.mjs` | A local stand-in for recordings, ingest, sensor data, devices and webhook registration, with rate-limit headers and the real error body | `node examples/mock-api/server.mjs` |
| `ingest-batch.mjs` | Create a recording, ingest three acceleration frames twice with one `idempotencyKey`, read them back | `node examples/ingest-batch.mjs` (mock server running) |
| `oauth-pkce.mjs` | PKCE verifier and S256 challenge, checked against the RFC 7636 appendix B test vector, and the authorize URL for "Continue with BrilliantWear" | `node examples/oauth-pkce.mjs` |
| `webhook-verify.mjs` | Verify an `X-BW-Signature` header against a payload signed in the same script, and serve a receiver with `node:http` | `node examples/webhook-verify.mjs` |

The relay and Web Bluetooth examples live in their own folders. They use the packages named in `package.json`; run `npm install` in `examples/` once. The session ID comes from `POST /v1/relay/session`; [Connect through the relay](../docs/developers/connect-through-the-relay.md) walks through all three commands.

| File | What it shows | Run it |
|---|---|---|
| `relay/mock-relay.mjs` | A local relay on port 8788 with the real session, ticket, role and limit rules | `node examples/relay/mock-relay.mjs` |
| `relay/hub-simulator.mjs` | A simulated hub that announces a pair of insoles and streams pressure and motion | `node examples/relay/hub-simulator.mjs <session-id>` (relay running) |
| `relay/viewer-sdk.mjs` | A viewer that uses `@brilliantwear/sdk` to list devices and print frames | `node examples/relay/viewer-sdk.mjs <session-id>` |
| `relay/viewer-raw.mjs` | The same viewer on a plain WebSocket, with the pressure `sensors` array the SDK drops | `node examples/relay/viewer-raw.mjs <session-id>` |
| `web-bluetooth/index.html` | Connect to a device from Chrome and print pressure and rotation. Needs a device | From `examples`, run `python3 -m http.server 8789` and open `http://localhost:8789/web-bluetooth/` in Chrome |

Pages that use these files: [Connect through the relay](../docs/developers/connect-through-the-relay.md), [Get first data over Web Bluetooth](../docs/developers/quickstart-web-bluetooth.md), [Ingest recordings](../docs/developers/ingest-recordings.md), [Continue with BrilliantWear](../docs/developers/continue-with-brilliantwear.md), [Webhooks](../docs/developers/webhooks.md), [REST API](../docs/developers/rest-api.md).
