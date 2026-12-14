---
title: What your organization can see
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/privacy/control-who-can-see-your-data.md
  - docs/privacy/what-apps-can-see.md
  - docs/privacy/export-or-delete-your-data.md
  - docs/guides/portal/accept-an-invitation.md
---

# What your organization can see

Joining a clinic, team or workplace organization does not open your recordings to it. A recording is yours until you file it to a team. Only that team's owners and admins can then open it, and each time one does, it shows on your Access page.

## How it works

An organization is a group of accounts. You join one when you accept its invitation. The invite is a link sent to your email address, and it works for 14 days. See [Accept an invitation](../guides/portal/accept-an-invitation.md). Your own personal workspace is separate and is only you.

Each person in an organization has a role. The ones that decide what someone can see of your data are:

| Role | What it can see |
|---|---|
| **Owner**, **Admin** | The member list with email addresses, roles and join dates. The device fleet. Recordings you file to the team. Studies the organization runs. |
| **Member** | The member list with email addresses. Only their own recordings. |
| **Fleet manager** | The device fleet, and can assign devices to members. |
| **Clinician** | The studies the organization runs, and the recordings people contribute to them. |

The organization's **Enterprise admin** role also reads studies. Other roles hold no extra view of your recordings that this page can state.

### Your devices and phones

Owners, admins and fleet managers can see the phones your organization's devices connect to: the platform, model, system and app version, whether the phone is active or signed out and when it was last seen, which of the organization's devices are on it with their firmware and battery percentage, the organization's own apps you use, and app, system and sign-in changes since its device arrived. They see your email address only if they assigned you a device that is on that phone. They never see a phone name, an IP address or a location. Details: [Partner portal](../partners/partner-portal.md#the-phones-view).

An organization's owner can also accept an offer from the maker of its devices. The maker can then read a fixed set of facts about the devices it made: serial number, type, side, size, status, firmware versions, a battery band (never the percentage) and the day of the last check-in. It cannot read recordings, sensor data or people. Members are not asked one by one. Details: [Data grants](../partners/data-grants.md#device-info-grant-facts-about-devices-you-made). These reads appear under **Who looked** on the Access page, as a person with a partly hidden email address.

### Your recordings

- **Default: only you.** When you record in the portal, the selector **File to** shows **Only me**. Choose a team name to file the recording to that team. The portal remembers the team you chose last time on that browser, so check the selector before you record.
- **After you file it.** The owners and admins of that team can open the recording, its sensor values, the preview, the CSV and JSON export, the notes, and any video. They see it under **Recordings**, in a view named after the team ("<name> team"), marked as recorded by you. They cannot rename, annotate, delete, upload, or bulk export it. Members of the team who are not owners or admins cannot open it.
- **You can take it back.** On the recording's page, set **Filed to** back to **Only me**. The team loses access at once.
- **It ends when either of you leaves.** If you leave the team, or the person looking is removed, access ends. The recording stays in your account.
- **It shows to you.** Each time a team owner or admin opens a recording you filed, the Access page records it under **Who looked**, with their email address partly hidden. See [Control who can see your data](control-who-can-see-your-data.md).
- Recordings made in a Data Lab session are not team recordings. They follow the Data Lab operator's rules.

### Devices

Owners, admins and fleet managers can add devices to the organization's **Device fleet**, assign a device to a member, and take it back. They see the device record and who it is assigned to, by email address, while that person is a member. Only the person who owns a device can add it to a fleet; an owner, admin or fleet manager cannot add yours for you. The fleet list is a list of devices; it does not hold recordings. A device leaves the fleet when its owner releases or transfers it, or deletes their account.

### Studies

Enrolling in a study does not hand the study your recordings. You choose which recordings to contribute. The people who run the study (owners, admins, enterprise admins and clinicians of the organization that runs it) can read the recordings contributed to it. On the Access page, **Withdraw** ends your enrollment; the screen says "Nothing new goes to the study. Recordings you already contributed stay with it." The list a study team sees includes a contribution only while you are still enrolled and your consent is still active.

## What it means for you

- If you are a **wearer**, your organization sees a recording only if you file it to the team, and you can check this any time on **Access** and on each recording's page.
- If you **run** an organization, you see the member list, the device fleet, studies, and the recordings members file to your team, if you are an owner or admin. You do not see recordings members keep as **Only me**.
- If you are an **owner** and your account is deleted, ownership passes to another member of the team. A team nobody else joined is closed.
- Removing a member (owners and admins can) ends their team access and unassigns devices assigned to them. Their recordings stay in their own account.

## Limits

- This page covers what the organization and recording code define. It does not state what a role other than the ones in the table can see.
- A team's owners and admins read a filed recording as you recorded it. It is not anonymized.

## Related

- [Control who can see your data](control-who-can-see-your-data.md)
- [What apps can see](what-apps-can-see.md)
- [Export or delete your data](export-or-delete-your-data.md)
- [Accept an invitation](../guides/portal/accept-an-invitation.md)
