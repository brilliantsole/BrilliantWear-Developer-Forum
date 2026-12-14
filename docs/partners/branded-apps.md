---
title: Branded apps
audience: [build, run, ai]
product: platform
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/partners/overview.md
  - docs/partners/partner-api-quickstart.md
  - docs/partners/partner-portal.md
  - docs/developers/register-an-app.md
  - docs/developers/rest-api.md
---

# Branded apps

A hardware partner has a brand: a display name, a key color, an optional logo, and an ordered list of BrilliantWear apps its customers see. A brand can only narrow the public catalog: it lists released apps. Signed-in readers also see apps on your list that BrilliantWear has offered to your brand but not yet released. Anyone can read a live brand without signing in. Your owners and admins edit it. BrilliantWear creates the brand and sets it live.

The examples use an invented brand called "Acme Wearables" with the id `acme-wearables`. Request and response shapes come from the API source and were not run against the live API from this page. Base URL: `https://api.brilliantwear.com`.

## The brand

A brand has these fields.

<!-- doctest: check hook=brand-fields target=stack -->
| Field | Rule |
|---|---|
| `id` | Lowercase slug, 2 to 40 letters, digits and dashes. Fixed when BrilliantWear creates the brand. `managed` is reserved. |
| `displayName` | 1 to 80 characters. |
| `keyColor` | `#rrggbb`. Stored in lower case. |
| `logoUrl` | `null`, or an `https` URL up to 300 characters, with no spaces, line breaks or credentials. Stored in its normalized form. |
| `poweredByBrilliantWear` | `true` or `false`. Only BrilliantWear can turn the credit off. |
| `status` | `draft` or `active`. A draft brand is `404` to the public. |
| `requiredTargets` | An array. BrilliantWear sets it. It is empty unless BrilliantWear changes it, and you cannot edit it. |
| `apps` | The ordered list of app slugs, limited to released registry apps and any app BrilliantWear has offered to your brand. |
| `updatedAt` | ISO 8601 time of the last change. |

The brand owner's organization id is never in a public answer.

## Who can do what

<!-- doctest: check hook=brand-permissions target=stack -->
| Action | Who |
|---|---|
| Read a live brand and its apps | Anyone, no sign-in |
| Read a draft brand | Its managers (send your token) and BrilliantWear admins |
| Edit name, color, logo; replace the app list | An accepted `OWNER` or `ADMIN` of the owning organization, or a BrilliantWear platform admin |
| Create a brand, set `status` to `active`, take a live brand back to `draft`, turn off `poweredByBrilliantWear`, set `requiredTargets` | BrilliantWear platform admin only. An owner gets `403`. |

A pending invite does not count as owner or admin. Writes take a signed-in user session. App tokens and API keys are refused. Every write is audited with the actor, and an optional `reason` of 3 to 500 characters.

## Find your brand

`GET /v1/brands/managed`, signed in. Returns the brands you manage; a BrilliantWear platform admin gets every brand. The brand id is not the organization slug, so look it up here.

<!-- doctest: http as=partner target=stack id=managed -->
```http
GET /v1/brands/managed
Authorization: Bearer <access-token>
```

<!-- doctest: json role=response of=managed target=stack -->
```json
[
  { "id": "acme-wearables", "displayName": "Acme Wearables", "ownerOrgId": "<org-id>", "status": "draft", "keyColor": "#00d4aa" }
]
```

## Edit the brand

`PUT /v1/brands/acme-wearables`. Send at least one field besides `reason`.

<!-- doctest: http as=partner target=stack -->
```http
PUT /v1/brands/acme-wearables
Authorization: Bearer <access-token>
Content-Type: application/json

{ "displayName": "Acme Wearables", "keyColor": "#00d4aa", "logoUrl": "https://cdn.example.com/acme.png", "reason": "launch branding" }
```

The answer is the brand object. Setting `status: "active"` or turning off `poweredByBrilliantWear` answers `403`; ask BrilliantWear.

## Choose the app catalog

The registry is the full list of released apps: `GET /v1/registry/apps`, no sign-in needed. Pick slugs from it, then replace your list in one call.

<!-- doctest: http as=partner target=stack id=set-apps -->
```http
PUT /v1/brands/acme-wearables/apps
Authorization: Bearer <access-token>
Content-Type: application/json

{ "apps": ["basic", "pressure", "center-of-pressure"], "reason": "first catalog" }
```

<!-- doctest: json role=response of=set-apps target=stack -->
```json
{ "brand": "acme-wearables", "apps": ["basic", "pressure", "center-of-pressure"] }
```

Rules:

- The array is the whole list and its order is the display order. An empty array empties the catalog.
- At most 200 apps. No repeats.
- Each slug must be a released registry app or an app BrilliantWear has offered to your brand. Otherwise `400`, naming the first slugs that are not.
- If the registry later retires an app, it disappears from your brand on the next read. Your saved list is not rewritten.
- Brand and catalog writes take turns. Two writers on one brand never interleave.

## Public brand reads

All three are `GET` and need no sign-in.

### The brand

<!-- doctest: http as=none target=stack id=brand hook=activate-brand -->
```http
GET /v1/brands/acme-wearables
```

<!-- doctest: json role=response of=brand target=stack -->
```json
{
  "id": "acme-wearables",
  "displayName": "Acme Wearables",
  "keyColor": "#00d4aa",
  "logoUrl": "https://cdn.example.com/acme.png",
  "poweredByBrilliantWear": true,
  "status": "active",
  "requiredTargets": [],
  "apps": ["basic", "pressure", "center-of-pressure"],
  "updatedAt": "2026-12-14T09:30:01.234Z"
}
```

An active brand read without a token is cacheable: `Cache-Control: public, max-age=60, stale-while-revalidate=3600`. A request that carries a token is `private, no-store`.

### The brand's catalog

<!-- doctest: http as=none target=stack -->
```http
GET /v1/brands/acme-wearables/apps
```

Returns `{ "brand": "acme-wearables", "locale": "en", "apps": [...], "vocab": {...} }`. Each app has `slug`, `name`, `summary`, `family`, `devices`, `surfaces`, `targets`, `url`, `status` and `sortOrder`, in your brand's order. The answer carries an `ETag`; send it back as `If-None-Match` to get `304`.

`name` and `summary` come in the caller's language. Send `X-BW-Locale` with `zh-Hant`, `zh-Hans`, `ja` or `ko`; otherwise `Accept-Language` is tried; otherwise English. A field with no translation shows in English. The answer varies on `X-BW-Locale`, `Accept-Language` and `Authorization`, with one `ETag` per language.

### The phone app's list

<!-- doctest: http as=none target=stack -->
```http
GET /v1/registry/apps?brand=acme-wearables
```

The same answer as the registry, cut to your brand's apps in your brand's order. The other filters `surface`, `device` and `family` still apply. An unknown or draft brand answers `404`, so a phone never falls back to the whole catalog for a brand that is not live. With no `brand` parameter nothing changes.

## Limits

- A brand is `404` to the public until BrilliantWear sets it active. Managers can read a draft with their token on `GET /v1/brands/<id>` and `GET /v1/brands/<id>/apps`. `GET /v1/registry/apps?brand=` answers `404` for a draft brand even to managers.
- A brand whose owner organization is closed is `404` on every read.
- The partner area can be switched off for your organization. Your own signed-in calls under `/v1/brands` then answer `403` with code `MODULE_OFF`. Public reads are not affected.
- A fleet linked to a partner offers customers only the partner's brand apps. See [Fleet console](fleet-console.md#partner-oversight).

## Errors

| Status | Meaning |
|---|---|
| `400` | Validation failed: bad color or logo, a slug that is neither released nor offered to your brand, a repeat, more than 200, nothing to change. |
| `401` | Not signed in, or a token that was sent is bad. |
| `403` | Not an accepted owner or admin, an app token or key was used, or the change is BrilliantWear's to make. |
| `404` | Unknown brand, draft brand to a stranger, or closed owner. |
| `409` | Brand id already exists (BrilliantWear creating a brand). |

Errors read `{ "error": "<CODE>", "message": "<text>" }`.

## Related

- [Partner platform overview](overview.md)
- [Partner API quickstart](partner-api-quickstart.md)
- [Partner portal](partner-portal.md)
- [Register an app](../developers/register-an-app.md)
- [REST API](../developers/rest-api.md)
