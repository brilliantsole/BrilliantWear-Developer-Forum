---
title: Add people and give them seats
audience: run
product: fleet
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/partners/fleet-console.md
  - docs/partners/ask-your-people-to-share-data.md
  - docs/privacy/what-your-organization-can-see.md
---

# Add people and give them seats

If you run safety or operations for a site with hundreds of workers, the first question is who has access. This page shows how to add people to the fleet console, give them seats and take access away. The console is available to organizations BrilliantWear has set up. For the full model, roles and API, see [Fleet console](fleet-console.md).

## Before you start

- You are an owner, fleet admin or group admin of a fleet, and two-step sign-in is on for your account.
- For a whole shift, a CSV file with two columns, `email` and `name`.

## Steps

1. Open the left menu. These steps use **People and seats**, and **Audit and export** if your role includes it. On your first day, **Getting started** walks you through six steps, from your organization to seeing it work.
2. Open **People and seats** and select **Invite a person**. Type an email and a name and choose the group, which the console calls a unit, such as a dock or a shift. **Send the invitation now** is unticked on purpose, so you can set up a whole team before anyone hears about it. Select **Add person**.
3. For a whole shift, select **Import CSV**. Use the two columns `email` and `name`, with up to 5,000 rows. Choose the group once. Every row gets its own result, so a typo in one line does not stop the others.
4. Select **Assign seats**. A seat is permission to use one app. Choose **Assign to a group**, pick the group, and everyone in it gets a seat, including people who join the group later. The dialog shows how many seats are free. Anyone past that is listed as not seated.
5. When someone leaves, open their record and select **Offboard**. Their seats end and any code they have not used is voided. To end one seat only, revoke it from the **Seats** tab.
6. If you are an owner or fleet admin (auditors can too), open **Audit and export** to see the tamper-evident record of console actions, with who did them and when. Group admins do not see this screen.

## Result

Your people are in groups with the seats they need, and each change is on the audit record.

## If it does not work

- **Add person will not submit.** The form needs a group. If the site has no groups yet, an owner or fleet admin creates one first.
- **Some people are listed as not seated.** The seat pool is full. Free a seat or ask your BrilliantWear contact for more.
- **The console asks you to sign in again.** Offboarding and similar actions need a fresh sign-in that lasts 5 minutes.

## Related

- [Fleet console](fleet-console.md)
- [Ask your people to share data](ask-your-people-to-share-data.md)
- [What your organization can see](../privacy/what-your-organization-can-see.md)
