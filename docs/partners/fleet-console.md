---
title: Fleet console
audience: [build, run, ai]
product: fleet
last_verified: "2026-12-14 cloud_app@4161fd39"
related:
  - docs/partners/overview.md
  - docs/partners/data-grants.md
  - docs/partners/branded-apps.md
  - docs/partners/partner-api-quickstart.md
---

# Fleet console

The fleet console lets an enterprise operator, or a hardware partner overseeing its customers, manage the people, groups, apps and limits of a fleet of devices, with a tamper-evident audit trail. It is available to organizations BrilliantWear has set up: a customer fleet exists only after it is created, and the console never shows a wearer's data unless that wearer said yes.

Console routes live under `https://api.brilliantwear.com/v1/fleet`. Request shapes below come from the API source and were not run against the live API from this page.

## How it works

A fleet (the API calls it a tenant) is one organization. It has a tree of units (`ENTITY`, `DEPARTMENT`, `GROUP`), people who belong to units, grants that give a person a role over a unit, and a published policy per unit.

- **Authority is a grant.** Each person holds roles through grants on a unit or tenant-wide. A role reaches that unit and everything under it, except where a unit is marked as a data boundary. Grants are read on every request, so removing a role takes effect on the next call.
- **Two-step sign-in is required** for every console role. Without it every call answers `403` with code `mfa_required`.
- **Step-up for sensitive actions.** Offboarding, publishing policy, granting roles, creating a data request and similar actions need a fresh password and authenticator code. Call `POST /v1/fleet/stepup` with `{ "password": "<password>", "totpCode": "<code>" }`. It returns `{ "stepUpToken": "<step-up-token>", "expiresAt": <ms> }`, valid for 5 minutes. Send it as the `X-Step-Up` header. Without it the answer is `401` with code `step_up_required`.
- **No staff bypass.** BrilliantWear staff reach a customer fleet only through a support grant that the customer approves, read-only, and every action lands on the customer's own audit chain.
- **The tenant comes from the path.** Calls use `/v1/fleet/<tenant-id>/...`. The `X-Org-Id` header is ignored. `GET /v1/fleet/tenants` lists the fleets you can act in.

### Roles

Fleet roles are separate from organization roles. They are set by grants inside the fleet.

| Role | What it can do |
|---|---|
| `OWNER` | Everything in the fleet, including settings, role grants, wearer data requests and the lost-device budget. A fleet always keeps one owner. |
| `FLEET_ADMIN` | Units, people, device enrolment and lost reports, app assignment, policy, audit reads, role grants. Not tenant settings or wearer data. |
| `GROUP_ADMIN` | People, enrolment, lost reports and app assignment inside their own units. Can read policy and analytics. |
| `AUDITOR` | Read people, audit, policy and analytics. Can export audit data. |
| `ANALYST` | Read analytics and policy. |
| `BILLING` | Read and write billing records. |

Owners can also build custom roles from the permission list. Some permissions cannot be put in a custom role.

### Partner oversight

A customer fleet can be linked to the hardware partner that sold it. BrilliantWear creates or ends the link, and a partner can also create a customer fleet itself. The partner's accepted owners and admins then hold a short, fixed set of permissions on that fleet, tenant-wide:

- Assign apps to **groups** (units). A partner cannot assign to a named person or enrolment (`403`, code `partner_groups_only`).
- Read policy and **tighten** it. A partner cannot loosen any limit that is in force (`403`, code `partner_policy_loosens`). Only the customer can undo a limit a partner set.
- Read the fleet's basic record, its overview counts, its units, its app catalog and its policy. Nothing else: not people, devices, wearer data, audit or analytics. Every other console route answers `403` for a partner.
- Only the partner's own brand app list is in the catalog for a fleet that has a partner.

The customer stays in control:

- Every partner write, and every partner read, is on the customer's audit chain with the partner organization named.
- The customer owner can pause the partner: `PUT /v1/fleet/<tenant-id>/partner/pause` with `{ "paused": true }` (step-up). While paused the partner holds nothing in the fleet, reads included.
- Customer owners are emailed when BrilliantWear links the fleet to a partner and after a partner publishes a policy there.
- Only BrilliantWear moves or ends a partner link.

## Create a customer fleet as a partner

Needs an accepted `OWNER` or `ADMIN` of a hardware partner organization that owns a brand, with two-step sign-in.

1. Call `POST /v1/fleet/partners/<partner-org-id>/customers` with `{ "name": "<customer name>", "ownerEmail": "<address>", "complianceProfile": "STANDARD", "status": "TRIAL" }` and a step-up token. `complianceProfile` is `STANDARD` or `HIPAA`. `status` is `TRIAL` or `ACTIVE`.
2. The API creates an enterprise organization and a fleet linked to you, with no owner, and emails the first owner an invitation that lasts 7 days. You join nothing.
3. The first owner accepts. They become the owner of the fleet and of the organization.

Rules: the first owner cannot be a member of your organization (`409`, code `first_owner_in_partner`). You can create at most 20 customer fleets a day (`429`, code `partner_daily_limit`). You can send the invitation again, or cancel it, with `POST` and `DELETE` on `/v1/fleet/partners/<partner-org-id>/customers/<tenant-id>/invite`, until the first owner accepts. After that, recovering an owner is the customer's job with BrilliantWear support.

`GET /v1/fleet/partners/<partner-org-id>/customers` lists your customer fleets with seat totals and the apps you gave them. A customer that paused you shows as withheld, with no counts.

## Manage people and groups

Each step is one call under `/v1/fleet/<tenant-id>`.

1. Create a unit: `POST /units` with `parentId`, `kind` and `name`. Marking a unit a data boundary is an owner action and needs step-up.
2. Add people: `POST /people`, or `POST /people/import` with CSV text. Each person gets an invitation that lasts 7 days; resend it with `POST /people/<id>/invite`.
3. Give a role: `POST /grants` with `personId`, `role` and optionally `unitId` (step-up). Leave `unitId` out for a tenant-wide grant.
4. Offboard someone who leaves: `POST /people/<id>/offboard` (step-up). Offboarding revokes the person's wearer-data yes.

Removing, offboarding or suspending one of two or more owners needs a second person to approve. Publishing a policy that raises a grace period also needs a second approver.

## Enrol a phone

A phone enrols with a one-time code that an admin creates.

1. An admin with the enrolment permission calls `POST /v1/fleet/<tenant-id>/enroll-codes` with `{ "unitId": "<unit-id>" }`, and optionally `"personId"` to tie the code to one person.
2. The API answers `201` with `{ "code": "<code>", "qr": "bw://fleet/enroll?code=<code>", "expiresAt": <ms> }`. The code is shown once, works once and lasts 15 minutes.
3. The person's phone redeems the code with `POST /v1/fleet/device/enroll`, limited to 10 a minute per address.
4. Mark a lost phone with `POST /devices/<id>/lost`. A lost phone is not revived by being seen again. `POST /devices/<id>/reinstate` (step-up) issues a new one-time code for the same person and phone, and the phone comes back as a new enrolment with a new key.

Enrolment, sync and app delivery to phones depend on the hub's fleet enrolment and on token signing being enabled for your fleet. You cannot check either from the API. If sync answers `503` with code `licensing_unavailable`, token signing is not enabled. Ask BrilliantWear whether both are on for your fleet before you plan a rollout.

## Assign apps

`POST /v1/fleet/<tenant-id>/app-assignments` with `{ "appSlug": "<slug>", "mode": "required", "targets": [{ "unitId": "<unit-id>" }] }`. `mode` is `required` (the hub installs it) or `available` (the hub offers it). Up to 200 targets; one target outside your scope refuses the whole request. `GET /apps` lists the apps you can assign. An app that is not in the catalog answers `unknown_app`.

## Policy

Policy limits what a unit's people can do with data. A lower unit can tighten a limit, never loosen one set above it.

- `GET /policy` returns the policy in force. `POST /policy/preview` shows the effect before you publish. `POST /policy` publishes (step-up).
- A publish replaces that unit's whole policy document.
- Data limits cover things such as capture, retention, token lifetime, modules off and which apps may pass data to which.

## Wearer data, by the wearer's yes

An owner can ask people in a unit to share sessions, and optionally raw data, with a stated purpose.

1. `POST /v1/fleet/<tenant-id>/data/requests` with `{ "unitId": "<unit-id or null>", "scopes": ["sessions"], "purpose": "<10 to 500 characters>" }` (step-up).
2. Each wearer answers for themselves. `GET /v1/fleet/me/data-requests` lists what was asked of them, `POST /v1/fleet/me/data-requests/<request-id>` says yes, and `DELETE` says no or withdraws an earlier yes. They can withdraw at any time.
3. With `data.read` you see, per person, only whether they are sharing. A per-person tally of "no" versus "not answered yet" is shown only when the group is at least the fleet's minimum group size (10 unless set higher, never below 5).
4. Sessions you can read are only those recorded after the person's yes, on devices enrolled in this fleet.

A fleet with a `CJIS` or `ITAR_EAR` compliance profile has this feature off.

## What the console never shows

- A sensor value or a recording, except by an explicit export of a session the wearer agreed to share raw (step-up, audit-logged).
- For a wearable: pairing, last check-in (to the hour), battery as a band.
- Who said no. The console sees counts of "no" only when a group is above the minimum group size, and never a name.
- To a partner: people, devices, wearer data, audit or analytics.
- To BrilliantWear staff: anything inside a fleet without an approved support grant.

## Limits

- Phone enrolment, sync and app delivery depend on the hub and on token signing for the fleet. See [Enrol a phone](#enrol-a-phone).
- Console reads and writes are rate limited per person or per fleet. A `429` carries `retryAfterMs`.
- An `ip_not_allowed` answer means the fleet restricts console access to a list of networks.
- Fleet errors read `{ "error": { "code": "<code>", "message": "<text>", "retryAfterMs": 0 } }`.

## Errors

| Status and code | Meaning |
|---|---|
| `403 forbidden` | No grant covers this action, or a partner called a route a partner may not use. Not a member and no such fleet answer alike. |
| `403 scope_forbidden` | The target is outside your unit scope. |
| `403 mfa_required` | Turn on two-step sign-in. |
| `403 module_off` | The console is switched off for this organization. |
| `401 step_up_required` | Send a fresh `X-Step-Up` token. |
| `409 device_lost` | A lost phone cannot be retired. Reinstate it. |
| `409 owner_exists` | The fleet already has an owner. |

## Related

- [Partner platform overview](overview.md)
- [Data grants](data-grants.md)
- [Branded apps](branded-apps.md)
- [Partner API quickstart](partner-api-quickstart.md)
