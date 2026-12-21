---
title: Sign people in with Continue with BrilliantWear from a script
audience: [build, ai]
product: api
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/developers/continue-with-brilliantwear.md
  - docs/developers/register-an-app.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/first-api-call.md
---

# Sign people in with Continue with BrilliantWear from a script

A short Node script can run the whole "Continue with BrilliantWear" sign-in: it sends the person to BrilliantWear, catches the redirect, swaps the one-time code for a token and reads who signed in. This is the standard OAuth 2.0 authorization code flow with PKCE (Proof Key for Code Exchange). [Continue with BrilliantWear](continue-with-brilliantwear.md) is the full reference.

## Before you start

- Node 20 or later.
- An app registration from [Register an app](register-an-app.md), with the redirect address `http://127.0.0.1:8765/callback` registered exactly, character for character, port included. Check it before you create the registration: the portal has no edit button for it today.
- Your client ID.
- These steps were checked against a practice server on 21 Dec 2026, not the live API.

The flow has four parts:

1. Your app sends the person to BrilliantWear.
2. They approve.
3. BrilliantWear sends them back to your address with a one-time code.
4. Your server swaps the code for a token, using a one-time secret (the verifier) that only your app made for this sign-in.

The verifier stays with your app. The challenge is its hash, and that is what you send first. `state` is a random value you check on the way back.

## Steps

1. Save this as `signin.mjs`.

   <!-- doctest: skip reason="needs your own registered app and a person to approve it" -->
   ```js
   import { createHash, randomBytes } from "node:crypto";
   import { createServer } from "node:http";

   const api = process.env.BW_API;
   const clientId = process.env.BW_CLIENT_ID;
   const redirectUri = "http://127.0.0.1:8765/callback";

   const verifier = randomBytes(32).toString("base64url");
   const challenge = createHash("sha256").update(verifier).digest("base64url");
   const state = randomBytes(16).toString("base64url");

   const url = new URL(`${api}/v1/oauth/authorize`);
   url.search = new URLSearchParams({
     client_id: clientId,
     redirect_uri: redirectUri,
     response_type: "code",
     scope: "RECORDINGS_READ PROFILE_READ",
     state,
     code_challenge: challenge,
     code_challenge_method: "S256",
   });
   console.log("Open this address in your browser:\n" + url);

   const code = await new Promise((resolve, reject) => {
     const server = createServer((req, res) => {
       const q = new URL(req.url, redirectUri).searchParams;
       res.end("You can close this tab.");
       server.close();
       if (q.get("state") !== state) return reject(new Error("state does not match"));
       q.get("code") ? resolve(q.get("code")) : reject(new Error("no code: the person said no"));
     });
     server.listen(8765, "127.0.0.1");
   });
   console.log("code received, state matches");

   const res = await fetch(`${api}/v1/oauth/token`, {
     method: "POST",
     headers: { "content-type": "application/x-www-form-urlencoded" },
     body: new URLSearchParams({
       grant_type: "authorization_code",
       client_id: clientId,
       code,
       redirect_uri: redirectUri,
       code_verifier: verifier,
     }),
   });
   const token = await res.json();
   console.log("scopes granted:", token.scope, "| expires in", token.expires_in, "seconds");

   const me = await (
     await fetch(`${api}/v1/oauth/userinfo`, { headers: { authorization: `Bearer ${token.access_token}` } })
   ).json();
   console.log("signed in as", me.email ?? me.id);
   ```

2. Run it:

   <!-- doctest: skip reason="needs your own client ID and a person to approve" -->
   ```bash
   export BW_API=https://api.brilliantwear.com
   export BW_CLIENT_ID=<app-id>
   node signin.mjs
   ```

3. Open the address it prints. The person sees your app's name, your organization and exactly what you asked for, and can approve or deny. They can take access back at any time.

## Result

The script prints `code received, state matches`, the scopes granted with `expires in 900 seconds`, and `signed in as` the person's email or ID. The access token lasts 15 minutes. The refresh token lasts 30 days, and each use returns a new one.

Approval is not consent to read data. The consent screen grants your app a token with scopes, but it does not create the person's consent record. To read this person's recordings your app still needs their consent, a separate step they take themselves. Until then a recordings read answers `403`. See [Scopes and consent](scopes-and-consent.md).

## If it does not work

- **`state does not match`.** The redirect came from a different sign-in than the one this script started. Run the script again.
- **`no code: the person said no`.** The person denied. Nothing was granted.
- **The browser shows an error page on the redirect.** The redirect address in the request is not the one in the registration, character for character. Check it with `GET /v1/app-registrations/<app-id>` and fix it with `PATCH`. See [Register an app](register-an-app.md#manage-the-app).

## Related

- [Continue with BrilliantWear](continue-with-brilliantwear.md)
- [Register an app and get an API key](register-an-app.md)
- [Scopes and consent](scopes-and-consent.md)
