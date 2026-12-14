---
title: My app does not connect to my insoles
audience: wear
product: apps
last_verified: "2026-12-14 steady@a842487 burst@c7a1819 datalab@3c31b80"
related:
  - docs/troubleshooting/bluetooth-unavailable.md
  - docs/troubleshooting/device-not-found.md
  - docs/guides/apps/get-started-with-steady.md
  - docs/guides/apps/get-started-with-burst.md
  - docs/guides/apps/get-started-with-data-lab.md
---

# My app does not connect to my insoles

Steady, Burst and Data Lab connect to insoles through Web Bluetooth in your browser. Use Chrome (or Edge) on a computer, put both insoles in your shoes, and select **Find insoles**. Pick one insole per press, so press it twice.

## There is no Find insoles button

**Cause** The app shows its button only when the browser offers Web Bluetooth, and not while both insoles are already connected. Safari and Firefox do not offer it. Burst's own text says: "This browser can't connect to insoles. Use Chrome on a computer, or try the demo." Data Lab says: "No Web Bluetooth in this browser. Use desktop Chrome or Edge on macOS / Windows / ChromeOS (not Safari or Firefox)."

**Fix** Open the app in Chrome or Edge on a computer. For why a browser cannot use Bluetooth and what to check, see [The browser cannot use Bluetooth](bluetooth-unavailable.md). To look around without insoles, use **Explore with sample data** in Steady or **Try the demo (no insoles)** in Burst.

## Burst stays on "Waiting for both insoles…"

**Cause** Burst needs both insoles before it goes on. It brings back insoles that this browser has used before. Otherwise you add them yourself, and the browser's list adds one device per pick.

**Fix** Select **Find insoles**, choose one insole and confirm, then select **Find insoles** again and choose the other. Burst's own line says to tap **Find insoles** if they do not show up by themselves. Insoles have no power switch, so there is nothing to turn on: a charged insole is already on. When both are in, the screen reads **Insoles live**.

## Steady says "One insole connected"

**Cause** Steady connects the insoles one at a time. The card says "The other one is not connected yet."

**Fix** Select **Find insoles** again and pick the second insole. The card then shows each insole's side (**L** or **R**) and battery.

## Steady says "Insoles not connected" or "Connected, waiting for data"

**Cause** **Insoles not connected** means no insole is connected. **Connected, waiting for data** means the insoles are connected but Steady has not received readings yet. Its card reads "Waiting for them to be worn".

**Fix** Put the insoles in your shoes and wear them. Select the dot at the top right of **Today** to open **Your insoles** and see the state. It reads **Streaming** when readings arrive.

## The browser's list shows no insoles

**Cause** The insoles are out of range, the battery is empty, or another app or page already holds the connection. Data Lab says a device talks to one host at a time.

**Fix** Charge the insoles, move close, and close any other page or app that connects to them. Then select **Find insoles** again. See [My device does not appear when I scan](device-not-found.md).

## Data Lab says "below rate" or "No data from" a device

**Cause** A device delivers readings below the rate the protocol needs. Data Lab says to keep the laptop within about 3 m (10 ft) with a clear line to the participant, close other Bluetooth devices and keep the tab in front. Its runner holds a session until each required device streams at 90% or more of its rate, unless the protocol sets another figure.

**Fix** Do those things, then select **Apply sensor settings & check** again. If a device stays silent during a trial, check its battery and distance and redo the trial.

## Related

- [The browser cannot use Bluetooth](bluetooth-unavailable.md)
- [My device does not appear when I scan](device-not-found.md)
- [Get started with Steady](../guides/apps/get-started-with-steady.md)
- [Get started with Burst](../guides/apps/get-started-with-burst.md)
- [Get started with Data Lab](../guides/apps/get-started-with-data-lab.md)
