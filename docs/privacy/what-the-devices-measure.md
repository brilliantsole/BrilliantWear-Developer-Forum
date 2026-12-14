---
title: What the devices measure
audience: [wear, ai]
product: platform
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/devices/insole-and-sense-at-a-glance.md
  - docs/privacy/what-apps-can-see.md
  - docs/privacy/export-or-delete-your-data.md
  - docs/privacy/what-your-organization-can-see.md
---

# What the devices measure

The insoles measure how hard you press on the ground and how your foot moves. They have no camera and no microphone. A recording keeps those pressure and motion values with the time, and the BrilliantWear cloud holds a recording only if an app you use sends it there.

## How it works

### What the insoles sense

Each insole has three kinds of parts, as the product page lists them:

- **Pressure points** under the sole. Each point reports how hard it is pressed. The values are raw sensor values, not kilopascals or newtons.
- **A motion sensor** with an accelerometer, a gyroscope and a magnetometer. It gives acceleration, rotation, orientation, gravity and step detection.
- **Haptic motors** that buzz. These are output: your app can make them vibrate. They do not record anything.

The product page lists no camera and no microphone for the insoles. The insole streams over Bluetooth at up to 200 Hz. A device does not always deliver exactly the rate you ask for.

### What Brilliant Sense senses

Brilliant Sense is a small module you wear on a wrist, ankle, leg or shoe. It measures motion in 9 axes, with orientation, gravity and step detection. An optional foot sensor adds pressure points under the foot. It has one haptic motor. It streams over Bluetooth at up to 200 Hz. For both kinds of device, see [Insoles and Sense at a glance](../guides/devices/insole-and-sense-at-a-glance.md).

### What reaches BrilliantWear

With the BrilliantWear SDK, a device connects straight to your app. In a browser, that is over Web Bluetooth. A recording reaches the BrilliantWear cloud only if an app you use sends it there. The BrilliantWear phone app (the hub) also reports to the cloud while it is connected, without any recording: device health (battery, charging state, signal, link quality, firmware version and last seen) and details of the phone (platform, model, language, system and app version). This page covers the SDK path. It does not list everything the phone app sends.

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="../assets/illustrations/data-flow-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="../assets/illustrations/data-flow-narrow.svg">
  <source media="(prefers-color-scheme: dark)" srcset="../assets/illustrations/data-flow-dark.svg">
  <img alt="Insoles send data over Bluetooth to your app; a recording reaches the BrilliantWear cloud only if your app sends it; the BrilliantWear phone app also reports device health while it is connected; apps and people you allow can see a recording" src="../assets/illustrations/data-flow.svg" width="720">
</picture>

*Where insole data goes. Your app receives it first; the cloud holds a recording only if your app sends one.*

### What a recording stores

When an app records for you in the portal, BrilliantWear stores:

- **Details.** A title, start time, end time and length. The sensors used and the rate for each. For each device: its ID, its type, its side, and where it sits on the body, such as "left foot". The name of the recording app, and the platform, app version and device model it ran on.
- **Samples.** Each sample is a time, the device, the sensor and its values: pressure points, and motion values such as acceleration, rotation rate, orientation and steps.
- **What you add.** Notes you attach to a recording, and video if you record the webcam (see below).

Account details such as your email address belong to your account, not to each recording.

### The webcam in the portal

The portal's recorder can also record your webcam next to the sensors. The camera stays off until you turn it on:

1. On the **Devices** page, the recorder shows a box named **Record webcam**. It is unticked, and it shows **Off**.
2. When you tick it, your browser asks you for camera permission. If you refuse, the box unticks and nothing is recorded.
3. After you allow it, the recorder shows the live picture: "Live preview · frame the shot, then Start Recording". Nothing is saved until you start the recording.
4. Unticking the box turns the camera off.

The camera and the microphone stay off unless you turn them on. The browser asks your permission before the camera opens. If your plan does not include the webcam, the box is grayed out and the camera never opens.

A saved video appears on the recording's page under **Video tracks**, with **Download** and **Delete**. If you filed the recording to a team, the team's owners and admins can see the video too. See [What your organization can see](what-your-organization-can-see.md).

## What it means for you

- Wearing the insoles gives an app pressure and movement values. It gets no pictures and no sound from them.
- Your app reads only what you allow. See [What apps can see](what-apps-can-see.md).
- You can download your recording details, or delete your recordings, at any time. See [Export or delete your data](export-or-delete-your-data.md).

## Limits

- This page is about the insoles and Sense as listed on the product pages and in the SDK. It does not describe any other device.
- Pressure values need a reference, such as a force plate, before you can read them as force.
- A recording keeps what the app sent. If your app records a long session, it keeps all of it until you delete it.
- BrilliantWear devices are for wellness and research use. They are not medical devices.

## Related

- [Insoles and Sense at a glance](../guides/devices/insole-and-sense-at-a-glance.md)
- [What apps can see](what-apps-can-see.md)
- [Export or delete your data](export-or-delete-your-data.md)
- [What your organization can see](what-your-organization-can-see.md)
