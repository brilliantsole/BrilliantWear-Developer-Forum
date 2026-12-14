---
title: Authentication
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/register-an-app.md
  - docs/developers/continue-with-brilliantwear.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/rate-limits.md
  - docs/developers/errors.md
---

# Authentication

The REST API at `https://api.brilliantwear.com` accepts three kinds of credential: an access token from signing in, an API key for your server, and an OAuth token for a person who approved your app. You always send the credential in a header. A token in the URL is ignored on REST routes.

## Credential types

| Credential | Looks like | Acts for | Lifetime |
|---|---|---|---|
| Access token (user session) | A signed JWT, `<access-token>` | The person who signed in | 15 minutes |
| API key | `bw_live_` and 32 characters | Your app. It acts for no person | Until you rotate it, switch the app off or delete it |
| OAuth token | An opaque string of 80 hex characters, `<access-token>` | The person who approved your app, within the scopes they approved | 15 minutes (`expires_in` is 900) |

Treat every token as opaque. The API checks a `Bearer` value first as a signed access token, then as an OAuth token.

An API key has no person behind it. It cannot own a device, and it cannot create or ingest a recording, because those belong to a person. A key can read a named person's recordings when that person has consented to your app. Use an OAuth token when you need to act for a person. See [Continue with BrilliantWear](continue-with-brilliantwear.md).

## Where the credential goes

Send it in a request header, in one of these forms:

<!-- doctest: header path=/v1/devices as=dev target=mock,stack -->
```http
Authorization: Bearer <access-token>
```

<!-- doctest: header path=/v1/devices as=none target=mock,stack path@stack=/v1/recordings?userId=<user-id> expect@stack=403 -->
```http
X-API-Key: bw_live_<your-api-key>
```

An API key may also be the whole value of the `Authorization` header, with no `Bearer` word: `Authorization: bw_live_<your-api-key>`. Do not write `Bearer bw_live_...`. The API reads a `Bearer` value as an access token or OAuth token only, so a key sent that way is refused with `401`.

A `?token=` query parameter is ignored on every REST route. A request that carries only a query token fails with `401` and the message `Authentication required`. URLs end up in access logs, browser history and `Referer` headers.

### WebSocket handshakes

A browser's `WebSocket` cannot set headers. Trade your header for a one-time ticket, then put the ticket in the URL.

<!-- doctest: http service=relay as=dev target=mock,stack expect=200 id=ticket -->
```http
POST /v1/ws-ticket
Authorization: Bearer <access-token>
```

<!-- doctest: json role=response of=ticket target=mock,stack -->
```json
{ "ticket": "<ticket>", "expiresIn": 30 }
```

Connect within 30 seconds with `?ticket=<ticket>`. A ticket works once and carries the same identity as the request that asked for it. A WebSocket handshake that has no `Authorization` header still accepts `?token=<access-token>`, but that form is deprecated. Use the header wherever your client can send one.

## Sign in with email and password

This route serves BrilliantWear's own apps and scripts you run against your own account. To act for other people, use OAuth.

<!-- doctest: http target=stack as=none hook=login-dev id=login -->
```http
POST /v1/auth/login
Content-Type: application/json

{ "email": "you@example.com", "password": "<password>" }
```

<!-- doctest: json role=response of=login target=stack -->
```json
{ "accessToken": "<access-token>", "userId": "<user-id>" }
```

The answer also sets a `refresh_token` cookie: `HttpOnly`, `SameSite=Strict`, path `/v1/auth`, 30 days, and `Secure` in production. A client that sends `X-Client-Platform: mobile` also gets `refreshToken` in the body, because a native app has no cookie jar.

Create an account with `POST /v1/auth/register` (`email`, and a `password` of 10 to 128 characters). It answers `201` with `{ "id", "email" }` and emails a verification link. Sign-in fails with `401` until you open that link.

## Refresh and sign out

<!-- doctest: http target=stack as=dev id=refresh -->
```http
POST /v1/auth/refresh
```

Send the refresh token as the cookie, or as `{ "refreshToken": "<refresh-token>" }` in the body. A body token wins over a cookie. The answer holds a new `accessToken`, and the refresh token is replaced each time you use it, so store the new one. A cookie is accepted only from the portal's own origin; any other browser origin gets `403`. A refresh token you present a second time after it was replaced is refused. If you present it again more than 30 seconds later, the API treats it as copied and revokes every refresh token of that account.

| Call | Does |
|---|---|
| `POST /v1/auth/logout` | Revokes the refresh token in the cookie and in the body. Answers `204` |
| `POST /v1/auth/logout-all` | Needs a user access token. Revokes every refresh token and every OAuth token of the account, and ends access tokens issued before this moment. Answers `204` |
| `POST /v1/auth/change-password` | Needs a user access token. Ends every other session and returns a fresh access token for this one. After five attempts in 15 minutes, further attempts answer `429` |

For OAuth tokens, refresh and revoke are different calls. See [Continue with BrilliantWear](continue-with-brilliantwear.md#refresh-and-revoke).

## Lockout

Ten failed sign-ins for one email address within 15 minutes lock that address for the rest of the 15-minute window. Every sign-in during the lock, even with the right password, answers `423 ACCOUNT_LOCKED`, and the person gets an email. The lock ends on its own. Sign-in also has a limit of 60 calls in 10 minutes per client IP address.

## Multi-factor authentication

Multi-factor authentication (MFA) uses a time-based one-time code (TOTP): 6 digits, 30-second steps, from an authenticator app.

| Call | Does |
|---|---|
| `POST /v1/auth/mfa/setup` | Returns `otpauthUrl`, `qrDataUrl` and 8 backup codes. MFA is not on yet |
| `POST /v1/auth/mfa/confirm` with `{ "code": "<6 digits>" }` | Turns MFA on |
| `DELETE /v1/auth/mfa` with `{ "code": "<code>" }` | Turns it off. Answers `204` |
| `POST /v1/auth/mfa/backup-codes/regenerate` with `{ "code": "<6 digits>" }` | Returns a new set of backup codes |

With MFA on, `POST /v1/auth/login` answers `401` with the message `MFA_REQUIRED` until you add `"totpCode"` to the body. `totpCode` is a 6-digit code or a 10-character backup code. A backup code works once. After five wrong codes in 15 minutes, further attempts answer `429` until the window ends. A code cannot be used twice, so wait for the next one. Some account plans require MFA, and requests from such an account answer `403` until MFA is on.

## Single sign-on

An account that an organization's identity provider created signs in through that organization only. `POST /v1/auth/login` for it answers `403` with the message `Sign in through your organization`, and that account cannot get tokens for a third-party app: the token exchange answers `403`.

## Which organization a request uses

A user access token acts in the person's personal organization unless you send `X-Org-Id: <org-id>`. You must be an accepted member of that organization or the request answers `403`. API keys and OAuth tokens act in the organization that owns the app.

## Limits

<!-- doctest: check hook=auth-limits target=stack -->
| Limit | Value |
|---|---|
| Access token | 15 minutes |
| Refresh token (portal and mobile) | 30 days, replaced on every use |
| OAuth access token | 900 seconds |
| OAuth refresh token | 30 days from issue, replaced on every use |
| Failed sign-ins before lockout | 10 in 15 minutes per email address |
| Sign-in calls | 60 in 10 minutes per client IP address |
| Wrong MFA codes | 5 in 15 minutes per account |
| One-time WebSocket ticket | 30 seconds, one use, 120 requests a minute |

## Errors

<!-- doctest: check hook=auth-errors target=stack -->
| Status | Code | Message | Cause |
|---|---|---|---|
| 401 | `UNAUTHORIZED` | `Authentication required` | No credential, or only a `?token=` |
| 401 | `UNAUTHORIZED` | `Invalid API key` | The key is unknown or the app is switched off |
| 401 | `UNAUTHORIZED` | `Invalid or expired access token` | A Bearer value that is neither a live access token nor a live OAuth token |
| 401 | `UNAUTHORIZED` | `Session revoked` | The account signed out everywhere after this token was issued |
| 401 | `UNAUTHORIZED` | `Invalid email or password` | Wrong sign-in |
| 401 | `UNAUTHORIZED` | `MFA_REQUIRED` | MFA is on and `totpCode` is missing |
| 423 | `ACCOUNT_LOCKED` | `Account is locked due to too many failed login attempts` | Lockout |

See [Errors](errors.md) for every code.

## Related

- [Register an app and get an API key](register-an-app.md)
- [Continue with BrilliantWear](continue-with-brilliantwear.md)
- [Scopes and consent](scopes-and-consent.md)
- [Rate limits](rate-limits.md)
- [Errors](errors.md)
