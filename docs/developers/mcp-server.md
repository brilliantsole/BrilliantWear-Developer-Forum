---
title: Developer MCP server
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/authentication.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/register-an-app.md
  - docs/developers/rest-api.md
---

# Developer MCP server

BrilliantWear runs a remote MCP (Model Context Protocol) server at `https://api.brilliantwear.com/mcp`. Connect it to Claude Code or any MCP client and the model can read the API spec, validate your app manifest, register extension schemas for your own app, and run your worker against synthetic sensor data. The developer tools never touch any real person's data. A second, separate scope lets a connected AI app read summaries of your own data, and only if you approve it.

The tool behavior below comes from the server source. It was not run against the live server from this page.

## Connect

The server speaks MCP over Streamable HTTP, statelessly: every call is a `POST` to `/mcp` with a JSON body. Once signed in, `GET` and `DELETE` answer `405`. Sign-in is OAuth 2.1 with PKCE, with your normal BrilliantWear login.

### Connect Claude Code

1. Run:

   <!-- doctest: skip reason="adds a server to the reader's own Claude Code settings" -->
   ```bash
   claude mcp add --transport http brilliantwear https://api.brilliantwear.com/mcp
   ```

2. In Claude Code, run `/mcp`, pick `brilliantwear` and choose to authenticate.
3. A browser opens the BrilliantWear consent screen for "BrilliantWear Developer Tools (MCP)". Sign in if asked, read the scope lines and approve.

After step 3 the tools are listed in your session. The consent screen asks for the developer tools scope. The data scope is a separate scope (see [Two scopes](#two-scopes)).

### Connect another client

Any client that supports remote MCP with OAuth follows this chain, with no configuration:

1. `POST /mcp` with no token answers `401` with `WWW-Authenticate: Bearer resource_metadata="https://api.brilliantwear.com/.well-known/oauth-protected-resource/mcp"`.
2. `GET /.well-known/oauth-protected-resource` (or the same path with `/mcp` added) names the authorization server and the scopes.
3. `GET /.well-known/oauth-authorization-server` lists the endpoints.
4. Optional dynamic client registration: `POST /v1/oauth/register`.
5. `GET /v1/oauth/authorize` and `POST /v1/oauth/token`. PKCE method `S256` is required. The client is the public client `mcp`; there is no client secret.

Redirect URIs accepted:

- `http://localhost`, `http://127.0.0.1` or `http://[::1]` on any port and path.
- `https://claude.ai/api/mcp/auth_callback` and `https://claude.com/api/mcp/auth_callback`, with no query string.

Anything else is refused at registration with `invalid_redirect_uri`.

### Tokens

An access token lasts 15 minutes and a refresh token 30 days. Revoke access at any time with `POST /v1/oauth/revoke`.

## Two scopes

| Scope | What it lets the connected AI do | Real user data? |
|---|---|---|
| `dev:tools` | Call the six developer tools below. | **No.** They work only on specs, schemas and built-in synthetic fixtures. |
| `data:read:assistant` | Call read-only tools that return summaries of your own data. | Yes, yours only, and only if you approve this scope. |

The developer tools cannot read or change any person's account. `test_worker` and `replay_session` run your worker against an in-memory stand-in for the API with generated data, and no push notification is ever sent. The one tool that writes, `register_extension_schema`, writes only a schema for an app your organization owns.

The data scope is off unless you approve it. Approving it records your acceptance that the results go to the AI app you connected. Until that notice stands, every data tool returns an error result with code `ai_consent_required`. Withdraw it with `DELETE /v1/assistant/consent/mcp`. Check it with `GET /v1/assistant/consent/mcp`.

## Developer tools

Scope `dev:tools`. All tools run as you, with your connection's rate limit.

| Tool | What it does | Writes anything? |
|---|---|---|
| `get_spec` | Returns a readable slice of the API spec by `path`, `tag`, `operationId` or `section` (`overview`, `sample-worker`, `schemas`). With no arguments it returns the overview and endpoint list. | No |
| `list_sensors` | Lists sensors with unit, channels, typical rate and sample schema, the stream and scope naming, encodings and the synthetic fixtures. Its pressure entry says newtons and 16 cells for an insole, which does not match the device SDK's raw values and 8 pads: see [Data formats and units](data-formats.md#units-by-path). | No |
| `validate_manifest` | Checks an app manifest with the same validator the API uses when you save one, and lists every problem. | No |
| `register_extension_schema` | Registers a versioned JSON Schema (`settings`, `session` or `label.<name>`) for an app you administer. With `dryRun: true` it only checks. A version is immutable. | Your own app's schema |
| `test_worker` | Runs your worker bundle once on a synthetic batch from a fixture (`walk`, `standing`, `fall`, `jump`). Returns status, CPU time, logs, API calls and the labels, events and settings it produced. | No |
| `replay_session` | Feeds a whole synthetic session to your worker in batches and returns one line per batch plus everything produced. | No |

`test_worker` and `replay_session` take your worker in one of three ways: `bundle` (source text), `entry` (an `https` URL, fetched with the production SSRF guard) or `useSample: true` (the sample worker from `get_spec` with `section: "sample-worker"`). Give exactly one. Pass `manifest.worker.streams` to see what production would let the worker read, `schemas` to validate labels and settings, and `appId` to choose the `ext.<appId>.*` namespace. `appId` is a name only; nothing is looked up. Nothing the sandbox produces is saved. Labels, events and settings exist only in the response.

### Example session

Ask your AI: "Check my manifest, then replay the fall fixture through my worker and tell me which batch raised the event."

1. `validate_manifest` with your manifest. Fix any listed problem.
2. `register_extension_schema` with `name: "settings"` and `dryRun: true`, if your worker stores settings.
3. `replay_session` with `fixture: "fall"` and `batchSec: 5`. The impact is at 20 s, so the batch starting at `atSec: 20` should be the only one with `events: 1`.

## Data tools

Scope `data:read:assistant`, behind the notice above. They read your own data and return summaries only, never raw sensor samples. They never write.

| Tool | Returns |
|---|---|
| `list_sessions` | Your recent recording sessions: when, how long, which app, which kinds of device and sensor. Up to 20, within 1 to 90 days. |
| `get_metrics` | Today's steps and active time and a per-day series for the last 1 to 30 days. Wellness information, not medical. |
| `find_labels` | Labels apps put on your sessions, subject to each label's own read rules. |
| `get_events` | Recent alerts and events raised for you: title, kind, severity, acknowledged or not. |
| `get_devices` | Your devices: kind, side, size, firmware version, last battery and connection state. |

Each answer is size-limited. Long arrays of numbers collapse to a count. Every call is audited.

## Limits

- **Rate:** 60 calls a minute per token, of which 10 can be sandbox runs (`test_worker`, `replay_session`). Over the limit answers `429` with `Retry-After`.
- **Sandbox, per run:** 1000 ms CPU at most (200 ms by default), 64 MB at most (32 MB by default), 10 s of wall time, 40 API calls and 10 events. Your bundle is at most 512 KB. You can lower the CPU and memory limits in `manifest.worker`.
- **`replay_session`:** at most 100 batches and 600 s of data per call, and 45 s of wall time in total. A run that runs out of time returns what it finished, with `truncated: true`.
- **Request size:** 1.5 MB.
- **Module switch:** an organization can have the developer MCP server switched off. Calls then answer `403` with code `MODULE_OFF`.
- **Who can connect:** only a BrilliantWear sign-in that completes the `mcp` client's OAuth flow. User sessions, API keys and other apps' tokens are refused with `401`.

### What is recorded

Each call writes an audit row (who, which tool, ok or not, how long, the caller's IP) and increments a monthly counter per developer and tool (calls, errors, sandbox CPU milliseconds). Your bundle, your schemas and the results are not logged.

## Errors

| Answer | Meaning |
|---|---|
| `401` with `WWW-Authenticate` | No token, an expired token, or a token that is not an `mcp` OAuth token. Start the sign-in again. |
| `403` `insufficient_scope` | The token has neither `dev:tools` nor `data:read:assistant`. |
| Tool result `ai_consent_required` | A data tool was called before the AI-provider notice was accepted. |
| `429` | Rate limit. The body carries `retryAfterMs`. |
| Tool result with `isError: true` | The tool failed. The text holds `{ "error": { "code", "message" } }`; it says what to fix. |

## Related

- [Authentication](authentication.md)
- [Scopes and consent](scopes-and-consent.md)
- [Register an app](register-an-app.md)
- [REST API](rest-api.md)
