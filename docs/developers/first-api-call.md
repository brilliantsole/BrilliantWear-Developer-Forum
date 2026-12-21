---
title: Make your first API call
audience: [build, ai]
product: api
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/developers/register-an-app.md
  - docs/developers/authentication.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/continue-with-brilliantwear.md
---

# Make your first API call

You register an app, get an API key, and call the API: first without the key (`401`), then with it (`403 CONSENT_REQUIRED`, because a person has not said yes yet). That `403` is the API working as designed: a person's data is theirs, and your app reads it only after they consent.

## Before you start

- A BrilliantWear account and a terminal with `curl` and `jq`. On a machine without them, use the Node `fetch` version in [REST API](rest-api.md).
- The key in this guide is a placeholder. Use your own key and keep it on your server.
- These steps were checked against a practice server on 21 Dec 2026, not the live API. Check the `403` with your own key before you rely on it.

## Steps

1. Sign in at the portal and open **Settings**. Turn on **Developer mode**. This adds the **Developer** page, where you later publish apps to the store. API keys do not come from that page.
2. Open **Organizations**, pick your organization, then open the **App registrations** tab. Select **New app registration**.
3. Enter an app name and a redirect address, which is where people land after they sign in with BrilliantWear. The form takes one address and has no edit button after you create the registration, so check it before you create. For a local test, use `http://127.0.0.1:8765/callback`.
4. Choose scopes. Scopes are the most your app may ever ask for, so pick the fewest you need. `RECORDINGS_READ` is already ticked; also tick `PROFILE_READ`.
5. Select **Create**. A green banner shows your API key once. Copy it now: only a fingerprint is stored, so it cannot be shown again. The banner has a Dismiss button and no Copy button, so select the text and copy it. Keep the key in a secret store or an environment variable, never in a web page or a mobile app. The app card also shows your **client ID**, which you use to sign people in.
6. Put the key in an environment variable:

   <!-- doctest: skip reason="needs your own API key" -->
   ```bash
   export BW_API=https://api.brilliantwear.com
   export BW_API_KEY=<your-api-key>
   ```

7. Leave the key out. You get `401`, because the API does not know who you are:

   <!-- doctest: skip reason="calls the live API; needs a real person's ID" -->
   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" "$BW_API/v1/recordings?userId=<person-id>"
   ```

8. Add the key:

   <!-- doctest: skip reason="calls the live API with your own key" -->
   ```bash
   curl -s -H "X-API-Key: $BW_API_KEY" "$BW_API/v1/recordings?userId=<person-id>" | jq .
   ```

## Result

Step 7 prints `401`. Step 8 prints an error body with `CONSENT_REQUIRED` and status `403`. The API now knows who your app is, and your app sees a person's recordings only after that person consents. See [Scopes and consent](scopes-and-consent.md) and [Continue with BrilliantWear](continue-with-brilliantwear.md).

An API key acts for your app, not for a person. It cannot list devices, because devices belong to people, and it cannot create or ingest recordings.

## If it does not work

- **You land on "No access" at the Developer page.** Developer mode is off. Turn it on in **Settings**. You do not need it for keys.
- **You cannot find where to create a key.** It is **Organizations**, then **App registrations**, then **New app registration**. **New app** on the **Developer** page makes an app-store listing, not a key.
- **You lost the key.** Rotate it. See [Register an app](register-an-app.md#manage-the-app).

## Related

- [Register an app and get an API key](register-an-app.md)
- [Authentication](authentication.md)
- [Scopes and consent](scopes-and-consent.md)
