---
title: Register an app and get an API key
audience: [build, ai]
product: portal
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/developers/authentication.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/continue-with-brilliantwear.md
  - docs/developers/webhooks.md
---

# Register an app and get an API key

You register an app in the portal under an organization you own or administer. The registration gives you an app ID, an API key that is shown once, and the list of scopes your app may ask for.

An app ID is also the `client_id` you use in "Continue with BrilliantWear". The same registration holds your webhooks.

## Before you start

- A BrilliantWear account with a verified email address. Sign up at `https://portal.brilliantwear.com`. A password has 10 to 128 characters.
- A role of OWNER or ADMIN in the organization that will own the app. Every account has a personal organization where you are the owner, and you can create more.
- The scopes your app needs, from [Scopes and consent](scopes-and-consent.md). Pick the fewest you can. You can change them later.
- One or more redirect URIs if your app will use "Continue with BrilliantWear". See the rules under Step 4.

The portal steps below name the screens as the portal shows them. The API calls under each step are what the portal sends. They are checked against the API source (`cloud_app@4161fd39`), not run against the live service, because this page needs your own account.

## Steps

1. Sign in at `https://portal.brilliantwear.com`.
2. The **Developer** page is not where keys come from. With **Developer mode** off (the default in Settings), the sidebar's Developers group shows only "API docs" and `/develop` answers "No access"; turning the mode on does not add keys to that page either. Open **Organizations** and pick an organization where you are OWNER or ADMIN, or create one. You become the OWNER of an organization you create.

   <!-- doctest: http target=stack as=dev expect=201 capture="org-id=$.id" -->
   ```http
   POST /v1/organizations
   Authorization: Bearer <access-token>
   Content-Type: application/json

   { "name": "Acme Labs", "slug": "acme-labs" }
   ```

   `slug` is 2 to 50 characters: lower-case letters, digits and hyphens. A slug already in use returns `409 CONFLICT`.

3. Open the organization's **App registrations** tab, then **New app registration**. Give the app a name of 1 to 200 characters. (**New app** on the **Developer** page, and **Create an app** there while you have no listings, are something else: they make an app-store listing and give no API key.)
4. Enter a redirect URI: where "Continue with BrilliantWear" sends the person back to your app. The form takes one. Through the API you can register 1 to 10, as in the request under step 6. The API accepts:

   <!-- doctest: check hook=redirect-uris target=stack -->
   - `https://` addresses.
   - `http://` only for `localhost`, `127.0.0.1` and `[::1]`, which is how a command-line tool or desktop app receives the code.
   - A custom scheme such as `myapp://auth/callback`, except `javascript`, `data`, `vbscript`, `blob`, `file`, `about` and `filesystem`.
   - Nothing with `ws`, `wss` or `ftp`.
5. Select the scopes. Scopes only for BrilliantWear's own apps are refused with `403` and a message that names them.
6. Create the app. Copy the API key now. It is shown once and the API stores only a hash, so it cannot be shown again.

   <!-- doctest: http target=stack as=dev expect=201 id=app capture="app-id=$.id api-key=$.apiKey" -->
   ```http
   POST /v1/app-registrations
   Authorization: Bearer <access-token>
   Content-Type: application/json

   {
     "orgId": "<org-id>",
     "name": "Acme gait lab",
     "scopes": ["RECORDINGS_READ", "RECORDINGS_WRITE", "DEVICES_READ", "PROFILE_READ"],
     "redirectUris": ["https://acme.example/callback", "http://127.0.0.1:8765/callback"]
   }
   ```

   The answer is `201` with the registration (`id`, `orgId`, `name`, `scopes`, `redirectUris`, `apiKeyPrefix`, `isActive`, timestamps) and one extra field, `apiKey`, set to `bw_live_` followed by 32 characters from `A-Z a-z 0-9 _ -`.

7. Store the key in your server's secret store. Never put it in a mobile app, a web page or a repository. An example in these docs writes it as `bw_live_<your-api-key>`.

## Result

You have three things:

| Item | Where it goes |
|---|---|
| App ID (`id` in the registration) | `client_id` in [Continue with BrilliantWear](continue-with-brilliantwear.md); `appId` when you register a webhook or when a person grants consent |
| API key `bw_live_<your-api-key>` | The `X-API-Key` header of server-to-server calls. See [Authentication](authentication.md) |
| Scopes | The ceiling of what your app can ask for. A person still has to consent before your app reads their data |

An API key alone cannot create or ingest a recording. It acts for nobody, so the first calls it can make on a person's data answer `403` until that person has consented. Creating and ingesting a recording needs a person's access token. See [Ingest recordings](ingest-recordings.md) and [Scopes and consent](scopes-and-consent.md).

## Manage the app

| Task | Call | Who may do it |
|---|---|---|
| List the organization's apps | `GET /v1/app-registrations?orgId=<org-id>` | `OWNER`, `ADMIN` or `MEMBER` |
| Read one app | `GET /v1/app-registrations/<app-id>` | `OWNER`, `ADMIN` or `MEMBER` |
| Rename it, change scopes or redirect URIs | `PATCH /v1/app-registrations/<app-id>` with `name`, `scopes`, `redirectUris` | OWNER or ADMIN of the app's organization |
| Replace the API key | `POST /v1/app-registrations/<app-id>/rotate-key` returns `{ "apiKey", "prefix" }` | OWNER or ADMIN |
| Switch it off | `PATCH` with `{ "isActive": false }` | OWNER or ADMIN |
| Delete it | `DELETE /v1/app-registrations/<app-id>` answers `204` | OWNER |

As of 21 Dec 2026 the app list in the portal shows the name, app ID, key prefix and scopes, but not the redirect URIs, and has no edit button. A mistyped redirect URI shows up as an error page when you try to sign in. Check it with `GET /v1/app-registrations/<app-id>` and fix it with the `PATCH` above. The key banner has a Dismiss button and no Copy button: select the key text and copy it before you dismiss.

Rotating the key makes the old key stop working at once. Switching an app off, or deleting it, also revokes every access and refresh token the app holds for every person.

## If it does not work

**Cause: `401 Please verify your email before logging in`.** Your account has not confirmed its address. **Fix:** open the link in the verification email, or request a new one with `POST /v1/auth/verify-email/resend`.

**Cause: `403` "You are not a member of this organization" or "This action requires role: OWNER or ADMIN".** You are not in that organization, or you are a plain member of it. **Fix:** ask an owner to change your role, or create your own organization.

**Cause: `403` "These scopes are available to BrilliantWear apps only".** You selected a scope reserved for BrilliantWear's own apps. **Fix:** remove the scope the message names.

**Cause: `400 VALIDATION_ERROR`.** A field is missing or out of range, for example no redirect URI, more than 10, or a scheme in the refused list. **Fix:** correct the field named in `message`.

**Cause: you lost the API key.** **Fix:** rotate it, then store the new one. The old key cannot be recovered.

## Related

- [Authentication](authentication.md)
- [Scopes and consent](scopes-and-consent.md)
- [Continue with BrilliantWear](continue-with-brilliantwear.md)
- [Webhooks](webhooks.md)
