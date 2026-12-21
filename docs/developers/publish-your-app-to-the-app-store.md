---
title: Publish your app to the App store
audience: [build, ai]
product: portal
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/developers/how-apps-share-one-pair-of-insoles.md
  - docs/developers/register-an-app.md
  - docs/developers/overview.md
---

# Publish your app to the App store

You publish an app in the portal by creating a listing, testing it with your own phone, submitting it for review and pressing **Publish to App Store** once it is approved. A listing is not an API registration: it has no API key. For a key, see [Register an app](register-an-app.md).

## Before you start

- A portal account with **Developer mode** turned on in **Settings**. This adds **Developer** to the menu.
- The address where your app runs.
- For **Test**: a phone with the BrilliantWear app, which is the hub. See [How apps share one pair of insoles](how-apps-share-one-pair-of-insoles.md).

## Steps

1. Open **Developer** and select **New app**.
2. Step 1: enter a name, a one-line tagline and the address where your app runs. Choose **Web app**.
3. Step 2: choose the devices it needs, for example **Left Insole** and **Right Insole**. Pick only devices you can use today.
4. Step 3, triggers, is optional. Select **Create App**.
5. The app starts as a **Draft**. Select **Test** to load it with your own phone as the hub. Test needs a phone running the hub: create a session in the portal and enter the code in the app.
6. Select **Submit for review**. The badge changes to **In review**.
7. When it is approved, select **Publish to App Store**.

## Result

Your app shows in the **App store** for the people your listing allows. Its badge goes from **Draft** to **In review** to published.

## If it does not work

- **Test does nothing.** It needs a phone with the hub and a session code. See step 5.
- **The review is slow.** The portal shows **In review** with no estimate and no notice of a decision. Check the badge.
- **You wanted an API key.** **New app** here creates an app-store listing and no key. Use **Organizations**, then **App registrations**.

## Related

- [How apps share one pair of insoles](how-apps-share-one-pair-of-insoles.md)
- [Register an app and get an API key](register-an-app.md)
- [Build on BrilliantWear](overview.md)
