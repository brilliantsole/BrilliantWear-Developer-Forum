---
title: Partner portal
audience: [build, run, ai]
product: portal
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/partners/overview.md
  - docs/partners/data-grants.md
  - docs/partners/partner-api-quickstart.md
  - docs/developers/authentication.md
---

# Partner portal

The portal at `https://portal.brilliantwear.com` is where a partner or enterprise organization manages its members and invites, its device list and the phones its devices run on, and sees which areas are on. Each action below also has an API call; the portal calls the same routes. Usage data about people appears only where wearers consent, and is covered in [Data grants](data-grants.md).

This page lists the calls and rules from the API source. Request shapes were not run against the live API from this page. Portal screen names come from the product's own documentation and were not re-checked against the portal source.

## Organization

A signed-in person sees the organizations they have joined. A pending invite is not listed.

- `GET /v1/organizations` lists your organizations, each with your `role`.
- `GET /v1/organizations/<org-id>` returns one organization and its members, including member email addresses. Only accepted members can read it.
- `PATCH /v1/organizations/<org-id>` with `{ "name": "<new name>" }` renames it. Needs `OWNER` or `ADMIN`.

Organization calls use the organization in the URL. The `X-Org-Id` header chooses the acting organization only for calls that do not name one.

## Members and invites

An invite is pending until the person accepts it. A pending invite gives no access to anything.

### Invite someone

1. Send `POST /v1/organizations/<org-id>/members/invite` with `{ "email": "<address>", "role": "MEMBER" }`. The role is `ADMIN` or `MEMBER`; the default is `MEMBER`. You need `OWNER` or `ADMIN`.
2. The API answers `201` with `{ "invited": "<address>", "role": "MEMBER", "status": "invited" }`. It emails a join link that works for 14 days.
3. The invited person opens the link, signs in with the address you invited, and accepts. Until then they are not a member. A link opened by a different signed-in address is refused.

Inviting the same address again replaces the pending invite for that role. You cannot invite an `OWNER`. Invite calls are limited to 30 an hour per client address. You cannot invite people into a personal organization.

### See and withdraw pending invites

- `GET /v1/workspaces/<org-id>/people` returns accepted `people` and, for admins, the pending `invites` with `email`, `role`, `sentAt` and `expiresAt`. Roles here read `owner`, `admin` or `viewer`.
- `DELETE /v1/workspaces/<org-id>/invites/<invite-id>` withdraws a pending invite. Admins only.
- `GET /v1/organizations/<org-id>/members` lists members. `OWNER`, `ADMIN` and `MEMBER` can read it.

### Change a role or remove someone

- `PATCH /v1/organizations/<org-id>/members/<user-id>` with `{ "role": "ADMIN" }` or `"MEMBER"`. Owners only through this route. An owner's role cannot change.
- `PATCH /v1/workspaces/<org-id>/people/<user-id>` with `{ "role": "admin" }` or `"viewer"`. Admins can use this route, in enterprise organizations only: in a hardware-partner organization it answers `404` and only the owner changes roles. You cannot change your own role.
- `DELETE /v1/organizations/<org-id>/members/<user-id>` removes a member. `OWNER` or `ADMIN`. The owner cannot be removed. Removing a person returns any device assigned to them to the pool, and cancels their unused join links.

## Devices in use

Two views exist. They answer different questions.

### The organization's device list

The device list holds devices an accepted member has put into the organization.

1. The person who owns the device calls `POST /v1/organizations/<org-id>/fleet` with `{ "deviceId": "<serial>" }`. They must be an accepted `OWNER`, `ADMIN` or `FLEET_MANAGER` of the organization, and only a device's current owner can add it. A device that belongs to someone else, that nobody owns, or that does not exist all answer `403`, so a serial cannot be probed.
2. `OWNER`, `ADMIN` or `FLEET_MANAGER` assigns it to an accepted member with `POST /v1/organizations/<org-id>/fleet/<device-id>/assign` and `{ "toUserId": "<user id or email>" }`.
3. `POST .../return` returns it. `DELETE /v1/organizations/<org-id>/fleet/<device-id>` removes it, for `OWNER` or `ADMIN`, after it is returned.

The list is `GET /v1/organizations/<org-id>/fleet` (limit up to 500). A device leaves the list when its owner transfers it, deregisters it or erases their account. An assignee's email shows only while they are still an accepted member.

### The phones view

The phones view shows the phones your devices connect to: platform (`ios`, `android` or `web`), model, system and app version, which of your devices are on each phone, and whether the phone is active. `OWNER`, `ADMIN` and `FLEET_MANAGER` can read it.

- `GET /v1/organizations/<org-id>/hosts` lists phones. Filters: `query`, `platform`, `state` (`active`, `recent`, `idle`, `signed_out`), `page`, `pageSize` (up to 100).
- `GET /v1/organizations/<org-id>/hosts/summary` returns counts by platform and app version.
- `GET /v1/organizations/<org-id>/hosts/<host-id>` returns one phone.

What the view leaves out, by design:

- A phone appears only where one of your devices is in use by the person who owns it now, and your organization either made the device or assigned it to that person before the device first appeared on that phone.
- Only your own devices on a phone are shown. Other devices on the same phone are not counted or named.
- Only your own apps and the BrilliantWear hub appear in the app list.
- A person is named only when you assigned them a device that is on that phone. Everyone else is a reference that is the same inside your organization and different in every other.
- No hardware id, IP address, location or phone name is recorded.
- A personal organization has no phones view.

## Usage data

A partner sees data about wearers only where they opt in, and only through the routes in [Data grants](data-grants.md):

- Your own apps' sessions and labels, wearer by wearer, for wearers who consent to that app.
- Device facts for devices you made, after a customer organization's owner accepts your single-use offer.

Nothing in the portal's device or phones views includes sensor samples or recordings.

## Modules

Areas of the platform can be switched off for an organization. A switched-off area answers its routes with `403` and code `MODULE_OFF`, and the portal hides its pages. Switching is in effect only where BrilliantWear has enabled it; until then every area is on. Ask your BrilliantWear contact which areas are switched off for your organization. The modules a partner meets are "Partner platform" (`/v1/brands`, `/v1/partners`), "Fleet console" and "Developer MCP server". BrilliantWear switches modules; you cannot switch your own.

## Limits

- Organization, member and invite calls need a signed-in user. App tokens and API keys are refused where a route says so.
- Invite calls: 30 an hour per client address.
- Fleet assignment calls: 60 a minute per person.
- Phones and device lists are bounded: a device list call returns at most 500 rows and a members call at most 1000.

## Errors

| Status | Meaning here |
|---|---|
| `401` | Not signed in, or the access token expired. |
| `403` | Not an accepted member, wrong role, a module is off (`MODULE_OFF`), or a device is not yours to add. |
| `404` | Unknown organization, device or invite, or a phone outside your view. |
| `409` | Already a member, a device already in a fleet, or a device still assigned. |

Core errors read `{ "error": "<CODE>", "message": "<text>" }`.

## Related

- [Partner platform overview](overview.md)
- [Data grants](data-grants.md)
- [Partner API quickstart](partner-api-quickstart.md)
- [Authentication](../developers/authentication.md)
