---
title: Data grants
audience: [build, run, ai]
product: api
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/partners/overview.md
  - docs/partners/partner-portal.md
  - docs/partners/partner-api-quickstart.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/rest-api.md
---

# Data grants

A partner can read two kinds of data, each through its own grant. Your own apps' sessions and labels are readable per wearer, only for wearers who consent to that app. A fixed list of device facts is readable for devices you made, only after a customer organization's owner accepts your single-use offer. Neither grant reaches sensor samples, recordings or a person's identity.

Base URL: `https://api.brilliantwear.com`. Request and response shapes come from the API source and were not run against the live API from this page.

## How it works

### Developer data view: your own apps, per wearer

An organization that owns a registered app can read what that app collected. See [Register an app](../developers/register-an-app.md) for how an app is registered.

<!-- doctest: http as=dev target=stack -->
```http
GET /v1/app-registrations/<app-id>/data/sessions?limit=50
Authorization: Bearer <access-token>
```

<!-- doctest: http as=dev target=stack hook=first-page -->
```http
GET /v1/app-registrations/<app-id>/data/labels?limit=50&cursor=<cursor>
Authorization: Bearer <access-token>
```

**Who can call it.** A signed-in person who is an accepted member of the organization that owns the app, with the role `OWNER`, `ADMIN`, `APP_OWNER` or `APP_COLLABORATOR`. The organization must be open and the app active.

<!-- doctest: check hook=data-view-callers target=stack -->
| Caller | Answer |
|---|---|
| Not signed in | `401` |
| An app token or API key | `403` |
| A member of the owning organization without one of those roles | `403` |
| Not a member (another organization's admin, BrilliantWear staff), a pending invite, an unknown or inactive app, a closed organization | `404`, the same for all of them |
| Any role, for an app owned by BrilliantWear itself | `404` |

BrilliantWear staff get no extra reach here. The check is membership of the owning organization.

**Which wearers are in it.** A wearer's rows appear only while that wearer has a live consent to your app that includes the `sessions:read` scope for the whole app. A wearer who has not answered, consented to another app, consented only to other scopes, revoked, let it expire, or was erased contributes nothing. The consent is part of the query, so a revoke takes effect on the next call. See [Scopes and consent](../developers/scopes-and-consent.md).

**What you see.**

| Kind | Fields |
|---|---|
| Sessions | `sessionId`, `wearer`, `startedAt`, `endedAt` (milliseconds since the Unix epoch, or `null`), and `ext` (your app's own session fields, when present) |
| Labels | `id`, `wearer`, `sessionId` (only for your own app's sessions), `name`, `start`, `end`, `data` |

Each answer is `{ "app": { "id", "name" }, "sessions": [...] | "labels": [...], "nextCursor": "<cursor>" | null }`, newest first.

`wearer` is a reference that stays the same for this app and differs in every other app, so two apps of one organization cannot join their lists. It contains no name, email or account id.

**What you never see:** sensor samples, recordings, another app's rows, a wearer's name, email or account id, or sessions the person deleted. To read samples, your app uses its own token one person at a time, as before.

**Audit.** Each read writes one audit row per wearer whose rows came back, naming your app, before the answer is sent. If the row cannot be written, the call fails and returns nothing. The wearer sees the read on their own Access page as your app reading their data. Who at your organization asked is in the row's metadata, not on the wearer's page.

### Device-info grant: facts about devices you made

A hardware partner can see a fixed set of device facts for devices it made, after the customer accepts. There is no portal page for this; it is an API flow.

1. **The partner makes an offer.** An `OWNER` or `ADMIN` of the partner organization calls `POST /v1/organizations/<partner-org-id>/device-info-grants`. The answer is `201` with `{ "id": "<grant-id>", "code": "<offer-code>", "expiresAt": "<ISO 8601 time>" }`. The code appears in this answer only. It works once and lasts 14 days. Nobody is emailed and no account is looked up; hand the code to your customer yourself.
2. **The customer checks the offer.** The owner of the customer organization calls `POST /v1/organizations/<customer-org-id>/partner-device-grants/preview` with `{ "code": "<offer-code>" }`. The answer names the partner and states what would be shared: `deviceInformation: true`, and `recordings`, `sensorData` and `people` all `false`. This writes nothing.
3. **The customer accepts.** The same owner calls `POST /v1/organizations/<customer-org-id>/partner-device-grants/accept` with the same body. The answer is `201`. A person's own personal organization counts as a customer: they are its owner.
4. **The partner reads.** An `OWNER`, `ADMIN` or `FLEET_MANAGER` of the partner calls `GET /v1/organizations/<partner-org-id>/devices-sold?limit=50&cursor=<cursor>`.
5. **Either side can end it.** The partner calls `DELETE /v1/organizations/<partner-org-id>/device-info-grants/<grant-id>` (this also withdraws an unaccepted offer). The customer's `OWNER` or `ADMIN` calls `DELETE /v1/organizations/<customer-org-id>/partner-device-grants/<grant-id>`. The partner's next read finds nothing.

The partner lists its offers and grants with `GET /v1/organizations/<partner-org-id>/device-info-grants`. The customer lists who sees its devices, and how many devices that is now, with `GET /v1/organizations/<customer-org-id>/partner-device-grants`.

**What a device read returns.**

<!-- doctest: json role=sample -->
```json
{
  "devices": [
    {
      "serial": "<device-serial>",
      "type": "insole",
      "side": "left",
      "model": null,
      "hardwareRevision": null,
      "size": null,
      "status": "ACTIVE",
      "authentic": true,
      "firmware": { "current": null, "target": null, "drift": false },
      "batteryBand": "ok",
      "lastCheckIn": "2026-12-13",
      "customer": { "ref": "c-<reference>", "kind": "organization", "name": "<customer name>" }
    }
  ],
  "nextCursor": null
}
```

- `status` is `ACTIVE` or `INACTIVE`. `firmware` holds the current and target version strings and whether they differ.
- `batteryBand` is `full` (80% or more), `ok` (30% or more), `low` (10% or more) or `empty`. Never the number.
- `lastCheckIn` is a calendar day, not a time.
- `customer.ref` is the same for you on every call and means nothing to anyone else. `name` is present only when the customer is an organization.
- Battery and last check-in count only while the person who reported them still owns the device.

**A device is covered only when all of these hold at the moment of the read:**

- BrilliantWear has recorded your organization as the maker of the device.
- It has exactly one current owner.
- Its customer has an active grant from you. The customer is the organization whose device list holds it, otherwise the owner's own personal organization.
- Your organization is still an open hardware partner and the customer organization is open.

A device sold on to someone else is not covered until the new owner accepts. If a customer accepted and `devices-sold` is empty, the devices may not have your organization recorded as maker; ask BrilliantWear.

**Never in the answer:** a person (name, email, account id), a recording, a sample, a label, an app, a phone, a pairing or a location.

**Audit.** Each offer, acceptance and end is written in the same transaction as the change. Each read writes one row per customer and device owner whose devices came back, before the answer is returned, and if the row cannot be written nothing is returned. The person who owns a device sees each read on their own Access page, even when their organization gave the grant. When an organization closes, every grant it gave or offered ends with it.

## What it means for you

| You are | You can see | You cannot see |
|---|---|---|
| A developer or partner reading your own app's data | Sessions and labels of wearers who consent to your app, as a stable pseudonymous reference | Samples, identities, another app's rows, a wearer who has not said yes |
| A partner with an accepted device-info grant | The fixed device facts above, for devices you made and one customer's yes covers | Streams, recordings, people, apps, phones, locations |
| A customer organization | Who sees your device facts and how many devices that covers, and the power to end it at once | |
| A wearer | Every read of your data on your Access page | |

Device facts are not data about a person's body or activity, so the device-info grant rests on the customer organization's yes. The owner of the device is not asked, but sees each read. Anything about a person's data stays behind that person's own consent.

## Limits

- Developer data: 300 requests a minute per client address, and 30 reads a minute per person per app. Past that, `429`. `limit` is 1 to 100, default 50. Responses are `Cache-Control: no-store`.
- Device facts: 10 acceptances or previews a minute per client address. 30 offers an hour per client address. At most 50 open offers per partner. 30 reads a minute per person per partner and 300 a minute per client address. `limit` is 1 to 100, default 50.
- A customer holds one grant per partner. A second accept answers `409`. An organization cannot accept its own offer (`400`). BrilliantWear's own organization cannot accept (`403`).
- Cursors are opaque. A cursor the API did not give answers `400`.
- A partner must be a hardware partner organization to offer a device-info grant (`403` otherwise).
- These routes accept signed-in people only. The `X-Org-Id` header plays no part; the organization in the URL decides.

### Errors

| Status | Meaning |
|---|---|
| `400` | Bad cursor or limit, or an organization accepting its own offer. |
| `401` | Not signed in. |
| `403` | App token or API key used, not an accepted member, wrong role, or not a hardware partner. |
| `404` | Unknown or used or expired offer code (all alike), grant not found, or an app you do not own. |
| `409` | Already sharing with that partner, or too many open offers. |
| `429` | Rate limit. Try again in a minute. |

Core errors read `{ "error": "<CODE>", "message": "<text>" }`.

## Related

- [Partner platform overview](overview.md)
- [Partner portal](partner-portal.md)
- [Partner API quickstart](partner-api-quickstart.md)
- [Scopes and consent](../developers/scopes-and-consent.md)
- [REST API](../developers/rest-api.md)
