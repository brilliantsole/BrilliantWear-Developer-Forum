---
title: Read pressure values
audience: [wear, build, ai]
product: insoles
last_verified: "2026-12-14 sdk@3e2b160d"
related:
  - docs/guides/devices/insole-and-sense-at-a-glance.md
  - docs/guides/portal/view-a-recording.md
---

# Read pressure values

Pressure from BrilliantWear insoles and the Sense foot sensor is a raw sensor value, not kPa or newtons. Use it to compare how much one sensor is pressed against itself over time. Calibrate against a reference to turn it into force.

## How it works

Each pressure sensor reports a whole number that rises as you press harder. The public SDK exposes it as the raw value, a 16-bit whole number from 0 to 65535. It also offers values derived from the raw one: a scaled value, and a normalized value that is relative to the smallest and largest values the SDK has seen so far.

A raw value has no unit. BrilliantWear publishes no calibration curve and no accuracy figure, so a value does not convert to kPa or newtons.

An insole has 8 pressure sensors. The Sense foot sensor has 16 per side.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../assets/illustrations/insole-pair-dark.svg">
  <img alt="A left and a right insole seen from above, each with 8 pressure sensors in mirrored places" src="../../assets/illustrations/insole-pair.svg" width="720">
</picture>

*The 8 sensors of a left and a right insole, as you look down at your feet. The left insole is the mirror of the right.*

## What it means for you

- **One sensor over time.** A higher value means harder pressure on that sensor, so you can watch one sensor rise and fall within a session.
- **One foot against the other.** BrilliantWear publishes no calibration between sensors or between the two feet, so equal left and right values do not prove equal force. Compare how the pattern changes in each foot.
- **One sensor against another.** The same applies across sensors: a higher value on one sensor than on another does not prove more force there.
- **One session against another.** Compare sessions only when the setup is the same, because nothing in the value corrects for a change in setup.
- **Absolute force.** Calibrate against a reference, such as a force plate, then convert. The conversion is yours to build and check.
- **Where the sensors are.** The device reports where its pressure sensors are, which is how the portal draws pads on a foot.

## Limits

- No validation study is published.
- BrilliantWear is for wellness and research use. Pressure values are not a medical measurement.
- Which axes and frames the motion data uses is described in the developer documentation, not here.

## Related

- [Insoles and Sense at a glance](insole-and-sense-at-a-glance.md)
- [View a recording](../portal/view-a-recording.md)
