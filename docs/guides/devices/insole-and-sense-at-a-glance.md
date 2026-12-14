---
title: Insoles and Sense at a glance
audience: [wear, ai]
product: insoles
last_verified: "2026-12-14 sdk@3e2b160d"
related:
  - docs/guides/devices/choose-an-insole-size.md
  - docs/guides/devices/read-pressure-values.md
  - docs/guides/portal/set-up-a-device.md
---

# Insoles and Sense at a glance

BrilliantWear insoles measure pressure under each foot and foot motion, and can buzz you. Sense is a compact motion module with a haptic motor, and it can add a foot sensor with 16 pressure points per side. Both are for wellness and research use, not for medical assessment or diagnosis.

## Insoles

Each insole has:

- 8 pressure sensors.
- A 9-axis motion sensor (acceleration, rotation rate and magnetic field, each on three axes).
- 2 haptic motors, one at the front and one at the rear. Each can be driven on its own.

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="../../assets/illustrations/insole-at-a-glance-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="../../assets/illustrations/insole-at-a-glance-narrow.svg">
  <source media="(prefers-color-scheme: dark)" srcset="../../assets/illustrations/insole-at-a-glance-dark.svg">
  <img alt="A right insole seen from above, with its 8 pressure sensors, 2 haptic motors and the charge ring named" src="../../assets/illustrations/insole-at-a-glance.svg" width="720">
</picture>

*A right insole from above, the big-toe side on the left. Teal marks the 8 pressure sensors.*

You get a left insole and a right insole. An insole tells the portal which foot it is, so you do not choose a side when you set one up. The insole charges inside the shoe, and it has no off switch: it stays on until the battery runs out.

In the portal an insole is listed with the type **Smart Footwear**.

## Sense

Sense is a compact module with a motion sensor and one haptic motor. It works with or without a foot sensor.

- **Foot sensor (optional).** With a foot sensor plugged in, Sense reads 16 pressure points per side.
- **Without a foot sensor.** There is no pressure and no left or right foot. Sense still records motion.
- **Registered as.** In the portal Sense is registered as **Brilliant Sense (Generic Sensor)**.

## What the data looks like

Pressure values are raw sensor values, not kPa or newtons. See [Read pressure values](read-pressure-values.md).

The motion data comes as separate streams. The public SDK names these motion types: acceleration, gravity, linear acceleration, gyroscope, magnetometer, game rotation, rotation, orientation, activity, step counter, step detector, device orientation and tap detector. A device reports to the SDK which of them it offers.

## Sample rate

Both devices stream at up to 200 Hz. That is the highest rate you can ask for, and a device does not always deliver exactly that rate.

## Battery

One measured figure, with its conditions: one insole ran for about 14 hours of continuous streaming at the highest rate until it disconnected from a Mac over Bluetooth. Pressure, accelerometer and gyroscope were all set to the highest rate, and the insole delivered about 159 Hz per stream. Measured on 4 Dec 2026.

Your battery life depends on the rates and sensors you turn on. The Devices page shows the battery percentage of a device while it is connected over Bluetooth, and shows a charging mark while it charges.

## Haptics

You can drive a haptic motor from the public SDK. It offers a library of named effects, for example click, double click, buzz and alert variants, and up to 8 effects can be played in sequence. It also accepts a custom waveform of up to 20 segments, each with an amplitude from 0 to 1. Vibration locations in the SDK are front, rear, left and right.

## Limits

- Physical size, weight, water resistance and operating temperature are not published, so this page gives none.
- The insole length for each size is not published. See [Choose an insole size](choose-an-insole-size.md).
- No accuracy figure for pressure or motion is published, and there is no validation study.
- Charging hardware, light behavior and care instructions are not covered here because BrilliantWear has not published them.

## Errors

If a device does not show up or will not add to your account, see [My device does not appear when I scan](../../troubleshooting/device-not-found.md) and [A device will not add to my account](../../troubleshooting/device-wont-register.md).

## Related

- [Choose an insole size](choose-an-insole-size.md)
- [Read pressure values](read-pressure-values.md)
- [Set up a device](../portal/set-up-a-device.md)
