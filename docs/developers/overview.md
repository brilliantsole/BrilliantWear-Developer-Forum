---
title: Build on BrilliantWear
audience: [build, ai]
product: platform
last_verified: "2026-12-14 brilliantwear@0.0.10 @brilliantwear/sdk@0.1.0 cloud_app@4161fd39"
related:
  - docs/developers/install-the-sdks.md
  - docs/developers/quickstart-web-bluetooth.md
  - docs/developers/connect-through-the-relay.md
  - docs/developers/rest-api.md
  - docs/developers/data-formats.md
---

# Build on BrilliantWear

You can get BrilliantWear sensor data into your own app in four ways: straight from a device over Web Bluetooth, through the phone app and the cloud relay, from the REST API, or as a webhook. Pick by where your code runs and whether you need a BrilliantWear account. The shortest path, Web Bluetooth, needs only a device and a Chromium browser.

## How it works

Every wearable talks Bluetooth to a **host**: a browser, the BrilliantWear phone app (the **hub**), or your own program. The host turns radio packets into sensor values. From there the data can go four places.

| Path | Your code runs | Package or endpoint | Needs |
|---|---|---|---|
| Web Bluetooth | In a Chromium browser on the same machine as the device | `brilliantwear` | A device. No account. |
| Relay | In a browser or on a server, anywhere | `@brilliantwear/sdk`, `wss://api.brilliantwear.com/v1/relay` | A BrilliantWear account, a hub that is signed in to the same account, and an access token |
| REST API | On your server | `https://api.brilliantwear.com/v1` | An organization, a registered app, an API key, and the wearer's consent |
| Webhooks | On your server | Your HTTPS endpoint | A registered app and a webhook secret |

A fifth piece sits across all four: **Continue with BrilliantWear** lets a person sign in to your app with their BrilliantWear account and approve what your app may read. See [Add Continue with BrilliantWear to your app](continue-with-brilliantwear.md).

## What it means for you

- **You want to see data in the next ten minutes.** Use Web Bluetooth. Follow [Get first data over Web Bluetooth](quickstart-web-bluetooth.md). To see data with no code at all, open the pressure page in the [examples gallery](https://brilliantsole.github.io/BrilliantWear-JavaScript-SDK/) in Chrome.
- **You want to try the relay without hardware or an account.** Run the local mock relay and hub simulator in [Connect through the relay](connect-through-the-relay.md). Everything on that page runs on your own machine.
- **You build a product that stores or analyses data.** Register an app ([Register an app](register-an-app.md)), then read [Scopes and consent](scopes-and-consent.md) before you write code. Wearer consent is a hard gate: without it the API returns `403 CONSENT_REQUIRED`.
- **You work with an AI agent.** Point it at [`llms.txt`](../../llms.txt) and read [Use this knowledge base with an AI agent](ai-agents.md).

### Time to first data

On 14 Dec 2026 the two mock paths were walked from a fresh clone with the published packages. The Web Bluetooth path was walked up to the browser's device chooser, because no device was on the bench, so its time is an estimate. The live REST path was not run, because it needs a real account and a wearer's consent.

| Path | First value on screen | What takes the time |
|---|---|---|
| Relay, local mock | About 3 minutes | `git clone`, `npm install`, three commands |
| Web Bluetooth | About 5 minutes with a device in hand | Pairing in the browser's device chooser |
| REST API, local mock | About 5 minutes | Start the mock, run one example |
| REST API, live | Not minutes: an account, an organization, an app registration, then the wearer's consent | Consent is by design a step the wearer takes |

## Limits

- Web Bluetooth works in Chromium browsers (Chrome, Edge and others based on Chromium) on desktop and Android, from `https://` or `http://localhost`. Safari and Firefox do not support it, and neither does any browser on iOS.
- Direct Bluetooth streams up to 200 Hz from a device that supports it. The BrilliantWear phone hub sends at most 50 frames per second per stream into the relay.
- The relay streams a person's own devices to their own sign-in. An app that a person has only approved cannot attach as a viewer. See [Relay WebSocket reference](relay-websocket.md#who-may-connect).
- The device SDK and the relay client are different packages with different data shapes. See [Data formats and units](data-formats.md).

## Related

- [Install the SDKs](install-the-sdks.md)
- [Licences](licences.md)
- [Documentation style guide](../style-guide.md)
