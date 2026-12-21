---
title: Add people, give seats, ask for data
audience: run
product: fleet
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/partners/fleet-console.md
  - docs/partners/roll-out-an-app-update.md
  - docs/privacy/what-your-organization-can-see.md
---

# Add people, give seats, ask for data

If you run safety or operations for a site with hundreds of workers, the first questions are who has access and what each person has chosen to share. This page shows how the fleet console answers both, with the person always in control. The console is available to organizations BrilliantWear has set up. For the full model, roles and API, see [Fleet console](fleet-console.md).

## Before you start

- You are an owner or admin of a fleet, and two-step sign-in is on for your account.
- Asking for data needs a fresh sign-in, so have your password and authenticator ready.
- For a whole shift, a CSV file with two columns, `email` and `name`.

## Steps

1. Open the left menu. These steps use **People and seats**, **Wearer data** and **Audit and export**. On your first day, **Getting started** walks you through six steps, from your organization to seeing it work.
2. Open **People and seats** and select **Invite a person**. Type an email and a name and choose the group, which the console calls a unit, such as a dock or a shift. **Send the invitation now** is unticked on purpose. You can set up a whole team first, and nobody hears about it until you decide. Select **Add person**.
3. For a whole shift, select **Import CSV**. Use the two columns `email` and `name`, with up to 5,000 rows. Choose the group once. Every row gets its own result, so a typo in one line does not stop the others.
4. Select **Assign seats**. A seat is permission to use one app. Choose **Assign to a group**, pick the group, and everyone in it gets a seat, including people who join the group later. The dialog shows how many seats are free. Anyone past that is listed as not seated.
5. When someone leaves, open their record and select **Offboard**. Their seats end and any code they have not used is voided. To end one seat only, revoke it from the **Seats** tab. The record of who did what stays in the audit trail.
6. Open **Wearer data**. The rule is on the page: only what each person agreed to share, and only from the moment they agreed. The top numbers show how many said yes, how many said no and how many have not answered. For a group below the console's minimum group size, the no and not-answered counts are hidden so nobody can be singled out. Nothing is read until a person answers.
7. Select **Ask for data**. Choose who to ask, a group or the whole organization. Say what the request is for, in plain words, between 10 and 500 characters. Everyone you ask reads this exact text. Choose **Sessions**, which covers when, how long and which app. Raw data is a separate choice.
8. Before you select **Ask**, agree the purpose with your legal and worker-representative contacts, and ask only for what you can explain in one sentence. Then select **Ask** and sign in again.
9. On each worker's phone, the request arrives with your exact words. They choose yes or no, and nobody can answer for them. A yes starts from that moment, and the worker can stop sharing whenever they like.
10. Back in the console, each request shows its answers: yes, no and waiting. Open a person who said yes to see their sessions since the yes, and nothing before it. Close the request and reading stops for everyone at once. The answers stay on record and nobody is asked again.
11. Open **Audit and export** to see the tamper-evident record of console actions, with who did them and when. It is a list, not a guess.

## Result

Your people are in groups with the seats they need, and you can read sessions only from people who said yes, only from the moment they said it. Each sensitive action is on the audit record.

## If it does not work

- **Add person will not submit.** The form needs a group. A small site with no groups yet needs to create one first.
- **Some people are listed as not seated.** The seat pool is full. Free a seat or ask your BrilliantWear contact for more.
- **The console asks you to sign in again.** Asking for data, offboarding and similar actions need a fresh sign-in that lasts 5 minutes.
- **A person does not appear to answer.** Nothing is read until they answer. Their phone must be enrolled in your fleet.

## Related

- [Fleet console](fleet-console.md)
- [Roll out an app update](roll-out-an-app-update.md)
- [What your organization can see](../privacy/what-your-organization-can-see.md)
