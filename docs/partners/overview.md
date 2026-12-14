---
title: Partner platform overview
audience: [build, run, ai]
product: platform
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/partners/partner-portal.md
  - docs/partners/fleet-console.md
  - docs/partners/branded-apps.md
  - docs/partners/data-grants.md
  - docs/partners/partner-api-quickstart.md
  - docs/developers/scopes-and-consent.md
---

# Partner platform overview

A hardware partner or an enterprise operator gets an organization on BrilliantWear, a portal to run it, and a small set of controlled ways to manage devices and see data. Wearer consent is always the minimum: a partner never sees more about a person than that person has agreed to, and a partner never sees streams or recordings through any partner route.

## How it works

BrilliantWear creates your organization and, for a hardware partner, your brand. You cannot create a partner organization or a brand yourself. After that, your owner signs in to the portal at `https://portal.brilliantwear.com` and the API is at `https://api.brilliantwear.com`.

What you get, and where it is explained:

| Piece | What it does | Who uses it | Page |
|---|---|---|---|
| Portal | Your organization, members, invites, device views and modules | Partner and enterprise staff | [Partner portal](partner-portal.md) |
| Fleet console | People, groups, app assignment, policy and an audit trail for a customer's devices | Enterprise operators, and a partner overseeing its customers | [Fleet console](fleet-console.md) |
| Branded apps | Your display name, color, logo and the list of apps your customers see | Hardware partners | [Branded apps](branded-apps.md) |
| Data grants | Two controlled reads: your own apps' data per wearer, and device facts from a customer | Partners and developers | [Data grants](data-grants.md) |
| Partner API | The same calls from code | Developers | [Partner API quickstart](partner-api-quickstart.md) |

### Organization types

Every organization has one type. You see the type on your organization record.

| Type | Meaning |
|---|---|
| `HARDWARE_PARTNER` | A company that makes devices. Can own a brand and offer device-fact grants to customers. |
| `ENTERPRISE` | An operator of devices for other people, such as a clinic, a team or a site. This is also the type of a customer organization a partner creates. |
| `DEVELOPER` | A company that builds apps. Owns app registrations. |
| `PERSONAL` | One person's own space. Created with every account. It has no team, no invites and no phones view. |
| `BRILLIANT_WEAR` | BrilliantWear's own organization. Nobody outside BrilliantWear holds it. |

### Roles in an organization

An invite carries one of two roles. Pending invites hold no role until they are accepted.

| Role | What it can do |
|---|---|
| `OWNER` | Everything an admin can do, plus delete the organization (only after every other member is removed), accept the organization's terms, and accept a partner's device-fact offer. An owner cannot be invited, removed or have their role changed. |
| `ADMIN` | Rename the organization, invite and remove members, change members' roles in an enterprise organization (not the owner's or their own; in a hardware-partner organization only the owner changes roles), edit the brand and its app list, register and manage apps, offer device-fact grants (partners), end a grant. |
| `MEMBER` | See the organization and its member list. The portal shows this as "viewer" in team pages. |

A few more roles exist for narrower jobs. `FLEET_MANAGER` can view and assign devices in the organization's device list and see its phones view. `APP_OWNER` and `APP_COLLABORATOR` belong to a registered app. BrilliantWear sets these roles; the invite route accepts only `ADMIN` and `MEMBER`.

The Fleet console has its own roles, set inside each customer fleet. See [Fleet console](fleet-console.md#roles).

### The consent floor

Three rules hold in every partner route:

1. **Data about a person needs that person's yes.** Your own apps' data per wearer is returned only for wearers who currently consent to that app. Revoking takes effect on the next call. See [Data grants](data-grants.md).
2. **Device facts are not data about a person.** A fixed list of device facts (serial, type, model, battery band, last check-in day) is shared when the customer organization's owner accepts a single-use offer. The grant never includes a person, a recording, a sample, a label, an app, a phone or a location. The person who owns the device can see each read on their own Access page.
3. **No partner path reads streams.** There is no partner route to sensor samples or recordings.

Every grant, offer and read is written to an audit log before an answer is returned. If the audit row cannot be written, nothing is returned.

### What is on for your organization

Areas of the platform are switched per organization. Without a switch an area is on. The partner area (`/v1/brands`, `/v1/partners`), the Fleet console and the developer MCP server can each be switched off for an organization by BrilliantWear. A signed-in request to a switched-off area answers `403` with code `MODULE_OFF` (the Fleet console answers `module_off` in its own error shape). Switching is in effect only where BrilliantWear has enabled it; until then every area is on. Ask your BrilliantWear contact which areas are switched off for your organization.

A brand is public only after BrilliantWear sets it active, and a customer fleet exists only after it is created for the customer. Where a page says "available to organizations BrilliantWear has set up", ask your BrilliantWear contact whether yours is.

## What it means for you

- **Hardware partner:** sign in as your owner, edit your brand and app list ([Branded apps](branded-apps.md)), hand a customer a device-fact offer code ([Data grants](data-grants.md)), and create customer fleets ([Fleet console](fleet-console.md)).
- **Enterprise operator:** run your fleet in the console, accept or end a partner's device-fact offer, and set limits that a partner can only tighten.
- **Developer:** read what your own apps collected, wearer by wearer, where wearers consent ([Data grants](data-grants.md)).
- **AI agent:** treat any page claim about "what a partner sees" as an upper bound. The actual answer is the smaller of the grant, the role and the wearer's consent.

## Limits

- Brand writes, the app picker (`GET /v1/brands/<brand-id>/available-apps`, for managers) and `GET /v1/brands/managed` accept signed-in users only. App tokens and API keys are refused on every write. Reads of a live brand need no sign-in.
- There is no platform-administrator pass on device-fact or developer-data reads. BrilliantWear staff are held to the same rules.
- Money, plans and prices are not self-serve and are not covered here.
- A partner organization and its brand are created by BrilliantWear. A brand goes live only when BrilliantWear sets it active.

## Related

- [Partner portal](partner-portal.md)
- [Fleet console](fleet-console.md)
- [Branded apps](branded-apps.md)
- [Data grants](data-grants.md)
- [Partner API quickstart](partner-api-quickstart.md)
- [Scopes and consent](../developers/scopes-and-consent.md)
