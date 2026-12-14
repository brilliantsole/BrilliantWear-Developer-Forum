---
category: Q&A
title: "Are the pressure values in kPa or newtons?"
mark_answered: true
---

**Question.** My recording shows pressure numbers. What unit are they in, and can I turn them into force?

**Answer.** Pressure from the insoles and the Sense foot sensor is a raw sensor value, not kPa or newtons. A higher value on one sensor means harder pressure on that sensor. BrilliantWear publishes no calibration curve and no accuracy figure, so a raw value does not convert to force by itself.

To get force, calibrate against a reference such as a force plate and build the conversion yourself. Do not compare raw values between the left and right foot, or between different sensors, as if they were equal forces.

More on what you can and cannot compare: [Read pressure values](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/guides/devices/read-pressure-values.md).
