---
title: Add Continue with BrilliantWear to your app
audience: [build, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/register-an-app.md
  - docs/developers/authentication.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/errors.md
---

# Add Continue with BrilliantWear to your app

"Continue with BrilliantWear" is the OAuth 2.0 authorization code flow with PKCE (Proof Key for Code Exchange, method S256). Your app sends the person to BrilliantWear, they approve, and you exchange the one-time code for a 15-minute access token and a 30-day refresh token. There is no client secret: the PKCE verifier proves the request is yours.

An approval is not consent to read data. After the person approves, you still need their consent before you can read their recordings. See [Scopes and consent](scopes-and-consent.md).

## Before you start

- A registered app with at least one redirect URI. See [Register an app and get an API key](register-an-app.md). Your app ID is the `client_id`.
- Node 18 or later to run the example.
- A place to receive the redirect: an `https://` address on your server, a custom scheme for a native app, or a loopback address such as `http://127.0.0.1:8765/callback` for a command-line tool.
- A server that makes the token call. The API answers cross-origin browser requests only to BrilliantWear's own sites, so a browser script on your origin cannot call `/v1/oauth/token`.

## Steps

1. Make the PKCE values. The verifier is a random secret that you keep. The challenge is its SHA-256 hash, base64url encoded. `state` is a random value you check when the person comes back.

   <!-- doctest: run id=pkce target=mock,stack -->
   ```bash
   node examples/oauth-pkce.mjs
   ```

   The script is [examples/oauth-pkce.mjs](../../examples/oauth-pkce.mjs). It checks its S256 code against the RFC 7636 appendix B test vector, then prints an authorize URL.

2. Send the person's browser to the authorize URL. All parameters are required.

   | Parameter | Value |
   |---|---|
   | `client_id` | Your app ID |
   | `redirect_uri` | One of your registered redirect URIs, character for character |
   | `response_type` | `code` |
   | `scope` | Scopes separated by spaces or commas, for example `RECORDINGS_READ PROFILE_READ` |
   | `state` | Your random value |
   | `code_challenge` | The S256 challenge |
   | `code_challenge_method` | `S256`. Nothing else is accepted |

   <!-- doctest: http as=none target=stack expect=302|303 hook=oauth-authorize -->
   ```http
   GET https://api.brilliantwear.com/v1/oauth/authorize
   ```

   The API redirects the browser to the consent screen at `https://portal.brilliantwear.com/oauth/consent`. It signs the person in if needed, shows your app, then lets them approve or decline.

   Scope names are the upper-case names in [Scopes and consent](scopes-and-consent.md). A name the API does not know is dropped without an error, so check `scope` in the token answer. The scopes you ask for must be a subset of the scopes on your registration.

3. Receive the redirect. On approval the browser goes to your `redirect_uri` with `code` and `state` added.

   <!-- doctest: output of=authorize-redirect target=stack -->
   ```text
   http://127.0.0.1:8765/callback?code=<code>&state=<state>
   ```

   Check that `state` equals the value you sent. The code lasts 10 minutes and works once. If the person declines, no code arrives, so treat a redirect or timeout without a code as a refusal.

   The API compares the redirect URI as a whole string, port included. For a command-line tool, register the exact loopback URI you will listen on and bind to that port.

4. Exchange the code at the token endpoint, from your server. The body is form-encoded or JSON.

   <!-- doctest: http as=none target=stack id=token capture="oauth-access=$.access_token refresh-token=$.refresh_token" -->
   ```http
   POST https://api.brilliantwear.com/v1/oauth/token
   Content-Type: application/x-www-form-urlencoded

   grant_type=authorization_code&client_id=<app-id>&code=<code>&redirect_uri=http%3A%2F%2F127.0.0.1%3A8765%2Fcallback&code_verifier=<code-verifier>
   ```

   <!-- doctest: json role=response of=token target=stack -->
   ```json
   {
     "access_token": "<access-token>",
     "token_type": "Bearer",
     "expires_in": 900,
     "refresh_token": "<refresh-token>",
     "scope": "RECORDINGS_READ PROFILE_READ"
   }
   ```

   `redirect_uri` must equal the one in step 2. `expires_in` is in seconds. `scope` lists the approved scopes with their API names, separated by spaces.

5. Call the API with the access token.

   <!-- doctest: http as=none target=stack token=oauth-access -->
   ```http
   GET https://api.brilliantwear.com/v1/oauth/userinfo
   Authorization: Bearer <access-token>
   ```

   The answer is `{ "id": "<user-id>" }`. With `PROFILE_READ` it also holds `email`, `emailVerified` and `billingTier`.

### Refresh and revoke

6. Before the access token expires, trade the refresh token for a new pair.

   <!-- doctest: http as=none target=stack id=oauth-refresh capture="oauth-access=$.access_token refresh-token=$.refresh_token access-token-or-refresh-token=$.refresh_token" -->
   ```http
   POST https://api.brilliantwear.com/v1/oauth/token
   Content-Type: application/x-www-form-urlencoded

   grant_type=refresh_token&client_id=<app-id>&refresh_token=<refresh-token>
   ```

   The answer has the same shape as step 4 and the same scopes. The old pair stops working, so store the new refresh token. A refresh token lasts 30 days from the moment it was issued. If you present a refresh token that was already replaced, the answer is `401`.

7. When the person signs out of your app, revoke the token.

   <!-- doctest: http as=none target=stack -->
   ```http
   POST https://api.brilliantwear.com/v1/oauth/revoke
   Content-Type: application/x-www-form-urlencoded

   token=<access-token-or-refresh-token>&client_id=<app-id>
   ```

   The answer is always `200` with `{ "revoked": true }`, also for a token that does not exist or belongs to another app. Revoking either token ends the whole pair.

### First-party apps and third-party apps

BrilliantWear's own apps get a one-tap screen, "Continue as <email>", instead of a list of scopes. The approval call behind it is the same. The API marks an app as first party by its app ID in a fixed list of BrilliantWear's own apps. Nothing in your registration sets or changes that flag, so your app always shows the full screen with your app's name, your organization's name and every scope you ask for.

You can read the public details the consent screen uses, with no credential:

<!-- doctest: http as=none target=stack -->
```http
GET https://api.brilliantwear.com/v1/oauth/client?client_id=<app-id>
```

The answer holds `id`, `name`, `orgName`, `scopes`, `redirectUris` and `firstParty`.

## Result

The runnable part prints the PKCE self-test and an authorize URL. This is the output from a run with Node 20:

<!-- doctest: output of=pkce -->
```text
PASS: S256 challenge matches the RFC 7636 appendix B test vector
verifier length 43 (keep it secret, send it only to /v1/oauth/token)
authorize URL:
https://api.brilliantwear.com/v1/oauth/authorize?client_id=%3Capp-id%3E&redirect_uri=http%3A%2F%2F127.0.0.1%3A8765%2Fcallback&response_type=code&scope=RECORDINGS_READ+PROFILE_READ&state=2_bwhZsIRXwWp7bwi6Nc6A&code_challenge=d5vI-LifegImq_ULY8SHPGPZMYtNtARPRoP1ZliPQeo&code_challenge_method=S256
```

The authorize, token, userinfo and revoke calls need your own registered app and a person to approve it, so they are shown as requests and answers, not as a run. They are checked against the API source (`cloud_app@4161fd39`). After step 4 you hold a bearer token that works for 15 minutes.

## If it does not work

The API answers OAuth errors in its usual JSON error shape, with `error` set to an upper-case code and a `message`. It does not use the RFC 6749 names such as `invalid_grant`. See [Errors](errors.md).

**Cause: `400` "redirect_uri is not registered for this client".** The URI is not on your registration, or differs by a character such as a trailing slash or the port. **Fix:** register the exact URI, or send the registered one.

**Cause: `400` "Only code_challenge_method=S256 is supported".** **Fix:** use S256.

**Cause: `403` "Requested scopes not permitted for this app".** You asked for a scope that is not on your registration. **Fix:** add it to the registration, or ask for fewer.

**Cause: `404` "App registration not found".** The `client_id` is wrong, or the app is switched off or deleted. **Fix:** check the app ID.

**Cause: `401` "Invalid or expired authorization code".** The code is older than 10 minutes or was already used. **Fix:** send the person through step 2 again.

**Cause: `401` "code_verifier does not match code_challenge", "redirect_uri mismatch" or "client_id mismatch".** The token call differs from the authorize call. **Fix:** send the verifier that made the challenge, and the same redirect URI and client ID.

**Cause: `403` "This account is managed by your organization and cannot sign in here".** The person's account belongs to an organization's single sign-on. **Fix:** none on your side. The person must use another account.

**Cause: the token answer has an empty or short `scope`.** A scope name was misspelled and dropped. **Fix:** use the exact upper-case names.

**Cause: `401` on a refresh.** The refresh token is older than 30 days, was replaced, or the person or an organization admin revoked the app. **Fix:** send the person through step 2 again.

## Related

- [Register an app and get an API key](register-an-app.md)
- [Authentication](authentication.md)
- [Scopes and consent](scopes-and-consent.md)
- [Errors](errors.md)
