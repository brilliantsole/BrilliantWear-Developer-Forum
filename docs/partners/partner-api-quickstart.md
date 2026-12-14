---
title: Partner API quickstart
audience: [build, run, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/partners/overview.md
  - docs/partners/branded-apps.md
  - docs/partners/data-grants.md
  - docs/developers/authentication.md
  - docs/developers/rest-api.md
---

# Partner API quickstart

From a hardware partner organization that BrilliantWear has created for you, to your first partner call: sign in, find your brand, set its app list and read it back as the public sees it. It takes about eight calls. You need an account that is an owner or admin of your partner organization.

Every request below is shown with placeholders. The shapes come from the API source and were not run against the live API from this page, so run them with your own account. Base URL: `https://api.brilliantwear.com`.

## Before you start

- BrilliantWear has created your partner organization and your brand, and sent a join link to your owner. You cannot create either yourself. If you have neither, contact your BrilliantWear contact first.
- You know the email address the join link was sent to.
- Your tool can send JSON and read the `Authorization` header you set. Replace each `<placeholder>` with your own value. Never paste a real password or token into a shared file.

## Steps

1. **Accept your invite.** Open the join link from the email, which looks like `https://portal.brilliantwear.com/join/<invite-token>`. Sign in with the address the invite was sent to and accept. The link works for 14 days. If you open it as a different address, it is refused.

2. **Turn on two-step sign-in.** Do this in the portal's account settings. It is not needed for the brand calls below. It is needed for the Fleet console routes in [Fleet console](fleet-console.md).

3. **Sign in to the API.**

   <!-- doctest: http as=none target=stack hook=login-partner -->
   ```http
   POST /v1/auth/login
   Content-Type: application/json

   { "email": "<your-email>", "password": "<your-password>", "totpCode": "<code-if-two-step-is-on>" }
   ```

   The answer holds `accessToken` and `userId`. The access token lasts 15 minutes. Send it on every call as `Authorization: Bearer <access-token>`. A refresh token is set as an `httpOnly` cookie for the portal; use `POST /v1/auth/refresh` to renew.

4. **Find your partner organization.**

   <!-- doctest: http as=partner target=stack -->
   ```http
   GET /v1/organizations
   Authorization: Bearer <access-token>
   ```

   The list holds every organization you have joined, each with your `role`. Note the `id` of the one whose `type` is `HARDWARE_PARTNER`. Your `role` should be `OWNER` or `ADMIN`.

5. **Find your brand.** The brand id is not the organization slug.

   <!-- doctest: http as=partner target=stack capture="brand-id=$.0.id" -->
   ```http
   GET /v1/brands/managed
   Authorization: Bearer <access-token>
   ```

   The answer is an array of `{ "id", "displayName", "ownerOrgId", "status", "keyColor" }`. Use the `id`. An empty array means your brand does not exist yet or you are not an accepted owner or admin.

6. **Pick apps from the registry.** No sign-in is needed.

   <!-- doctest: http as=none target=stack -->
   ```http
   GET /v1/registry/apps
   ```

   Each app in `apps` has a `slug`. Only released apps appear here. Apps BrilliantWear has offered to your brand are listed for managers at `GET /v1/brands/<brand-id>/available-apps`. Choose the slugs you want and their order.

7. **Set your brand's app list.**

   <!-- doctest: http as=partner target=stack hook=two-slugs -->
   ```http
   PUT /v1/brands/<brand-id>/apps
   Authorization: Bearer <access-token>
   Content-Type: application/json

   { "apps": ["<app-slug>", "<app-slug>"], "reason": "first catalog" }
   ```

   The array replaces the whole list, in display order.

8. **Read it back.**

   <!-- doctest: http as=partner target=stack -->
   ```http
   GET /v1/brands/<brand-id>
   Authorization: Bearer <access-token>
   ```

   Then, with no `Authorization` header, read what the public and a phone see:

   <!-- doctest: http as=none target=stack expect=404 -->
   ```http
   GET /v1/registry/apps?brand=<brand-id>
   ```

## Result

- Step 7 answers `200` with `{ "brand": "<brand-id>", "apps": [...] }`, the list you sent.
- Step 8's first call returns your brand object with `apps` in your order and `updatedAt` set to the time of your change.
- Step 8's second call answers `404` while your brand is a draft. This is expected: the public sees a brand only after BrilliantWear sets it active. Once it is active, the call returns the registry list cut to your apps, in your order.

To change the name, color or logo, see [Branded apps](branded-apps.md#edit-the-brand).

## If it does not work

- **`401` on any call.** The access token expired (15 minutes) or was not sent. Sign in again or refresh.
- **`401` on login.** Wrong address or password, or the two-step code is missing or wrong. Login is limited to 60 attempts per 10 minutes per client address.
- **`403` on step 7.** You are not an accepted owner or admin of the organization that owns the brand, you used an API key or app token (writes need a signed-in user), or the partner area is switched off for your organization (`MODULE_OFF`).
- **`400` on step 7.** One or more slugs are neither released apps nor offered to your brand, a slug repeats, or there are more than 200. The message names the first slugs that failed.
- **`404` on `GET /v1/brands/<brand-id>` without a token.** Your brand is still a draft. Send your token to read it.
- **Empty list in step 5.** Your invite is still pending, or BrilliantWear has not created your brand.

## Related

- [Partner platform overview](overview.md)
- [Branded apps](branded-apps.md)
- [Data grants](data-grants.md)
- [Authentication](../developers/authentication.md)
- [REST API](../developers/rest-api.md)
