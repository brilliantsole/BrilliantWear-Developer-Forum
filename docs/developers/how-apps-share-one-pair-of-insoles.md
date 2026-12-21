---
title: How apps share one pair of insoles
audience: [build, ai]
product: hub
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/developers/overview.md
  - docs/developers/scopes-and-consent.md
  - docs/developers/publish-your-app-to-the-app-store.md
  - docs/privacy/what-apps-can-see.md
---

# How apps share one pair of insoles

Several apps can use one pair of insoles at the same time, because your app never talks to an insole directly. It asks the hub, and the hub hands it only what the person allowed. The hub is the BrilliantWear app on the person's phone.

## How it works

An insole belongs to the person wearing it. The hub holds the Bluetooth connection once and shares it with each app the person allows. Every app they open becomes a layer on top of that one connection.

The first time an app opens, the hub asks "Allow this app to use your devices?". It lists each permission in plain words, with a label for how sensitive it is. The person chooses **Allow** or **Don't allow**. At any time they can switch one permission off, pause the app's device access, or remove everything.

## What it means for you

Two rules for your app:

1. Ask for the fewest permissions you can.
2. Handle a no. Keep working with what you have and say what is missing. Never assume a sensor is there.

## Limits

- The hub decides what your app receives. You cannot ask a device for more than the person allowed.
- This page covers the phone hub. A browser page that connects to a device itself, as in [Stream pressure and rotation in a web page](stream-pressure-and-rotation-in-a-page.md), is a separate path.

## Related

- [Publish your app to the App store](publish-your-app-to-the-app-store.md)
- [Scopes and consent](scopes-and-consent.md)
- [What apps can see](../privacy/what-apps-can-see.md)
