---
category: Developers
title: "Which package do I install: brilliantwear or @brilliantwear/sdk?"
mark_answered: true
---

**Question.** I see two npm packages. Which one reads my insoles?

**Answer.** Install `brilliantwear` to talk Bluetooth to a device from a Chromium browser or Node. Install `@brilliantwear/sdk` to read a device through the BrilliantWear phone app or the cloud relay. Most apps need only one. On 14 Dec 2026 the latest versions were `brilliantwear` 0.0.10 and `@brilliantwear/sdk` 0.1.0.

The two packages hand you different data shapes, so code written for one does not run on the other. For example, a relay frame keeps only `x`, `y` and `z` from a value, so the per-pad pressure values do not arrive through `@brilliantwear/sdk`.

Full steps: [Install the SDKs](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/install-the-sdks.md). Shapes and units: [Data formats and units](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/data-formats.md).
