---
title: What apps can see
audience: [wear, ai]
product: platform
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/privacy/control-who-can-see-your-data.md
  - docs/privacy/export-or-delete-your-data.md
  - docs/privacy/what-the-devices-measure.md
  - docs/guides/portal/create-an-account.md
---

# What apps can see

An app built by another developer that asks to sign you in with BrilliantWear gets only the permissions listed on its consent screen, and nothing before you select **Approve**. You can take that access back at any time on the Access page.

## How it works

When an app asks to sign you in, it sends you to a BrilliantWear page, not a page of its own. You see:

- The heading **Authorize app**, then the app's name and "by" the organization that registered it.
- The sentence "wants to access your BrilliantWear account", with your email address.
- One line for each permission the app asked for, each with a check mark.
- A note that says where you will be returned, and "You can revoke access at any time."
- Two buttons, **Deny** and **Approve**.

**Deny** sends you back to the app with an "access denied" answer, and nothing is shared. **Approve** gives the app a sign-in limited to the permissions on the screen. Each approval is written to a log, with the app, the permissions, and the time.

The page refuses to continue, and shares nothing, if the app is not registered or has been switched off, or if the return address in the link is not one the app registered.

BrilliantWear's own apps use a shorter screen. It shows the app's name, **Continue as** and your email address, and a **Cancel** button, with no permission list. What those apps hold still shows on the Access page, marked **BrilliantWear**.

### The permission lines

These are the lines the consent screen can show for the apps that are open to everyone. The first column is the exact sentence on the screen. The second is the permission name the app's developer asks for.

| Sentence on the screen | Permission name | What the app can do |
|---|---|---|
| Read your recordings and sensor data | `RECORDINGS_READ` | Open your recordings and their sensor values. |
| Create recordings and upload sensor data as you | `RECORDINGS_WRITE` | Add recordings to your account. |
| Stream live sensor data | `RECORDINGS_STREAM` | Receive sensor values as they arrive. |
| Read your studies | `STUDIES_READ` | See the studies you are in. |
| Create and change studies | `STUDIES_WRITE` | Make and edit studies. |
| See your registered devices | `DEVICES_READ` | See the devices on your account. |
| Read your basic profile | `PROFILE_READ` | See your email address, whether it is verified, and your plan. |
| Manage webhooks | `WEBHOOKS_WRITE` | Set up webhooks (messages the platform sends to the app's server). |
| Read marketplace datasets | `MARKETPLACE_READ` | Read datasets in the data marketplace. |
| Read your Steady data and care circle | `CARE_READ` | Read your Steady data and the people in your Steady circle. |
| Save Steady measurements and manage your care circle | `CARE_WRITE` | Save Steady measurements and change your Steady circle. |
| Read your Burst results, rankings and crews | `PERFORMANCE_READ` | Read your Burst results, rankings and crews. |
| Save Burst results and manage your crews and challenges | `PERFORMANCE_WRITE` | Save Burst results and change your crews and challenges. |
| Run Data Lab sessions as a study operator (participants, protocols, datasets) | `DATALAB` | Run Data Lab sessions for the participants and protocols you operate. |
| Raise alerts that can send you a notification | `EVENTS_WRITE` | Create alerts for you. |

An app can ask for a subset of these lines. The consent screen shows only what that app asked for. The platform also has permission lines for apps that are not open to everyone. They are not listed here.

## What it means for you

- **An app gets only what you approve.** A request that needs a permission the app does not hold is refused.
- **Your profile stays small unless you allow more.** Any app you sign in to learns your account ID. Without **Read your basic profile**, that is all it learns about you. With it, the app also learns your email address, whether it is verified, and your plan.
- **Reading your recordings takes your consent each time.** For every request to read one of your recordings, the platform checks that you hold a live access consent for that app. If you do not, the request is refused. In the recording details an app reads, your account ID and your device IDs are replaced with codes that do not reveal the real ones.
- **You take access back with one action.** On the Access page, select **Revoke** next to the app. The app stops reading your data right away, and its sign-ins end. See [Control who can see your data](control-who-can-see-your-data.md).
- **Your data stays yours.** You can download it or ask for your account to be deleted at any time. See [Export or delete your data](export-or-delete-your-data.md).
- The privacy policy on brilliantwear.com says: "We do not sell your personal information." The same policy also lists the kinds of providers BrilliantWear may share information with; read it at https://brilliantwear.com/pages/privacy-policy.

## Limits

- **What an app already received stays with it.** Revoking stops new reads. It cannot take back data the app has already copied. The Access page says this when you confirm a revoke.
- **Only a signed-in person can approve.** An app cannot approve a request for itself or on your behalf.
- **First-party apps do not show the list.** For BrilliantWear's own apps, check what they hold on the Access page.

## Related

- [Control who can see your data](control-who-can-see-your-data.md)
- [Export or delete your data](export-or-delete-your-data.md)
- [What your organization can see](what-your-organization-can-see.md)
- [What the devices measure](what-the-devices-measure.md)
- [Create an account](../guides/portal/create-an-account.md)
