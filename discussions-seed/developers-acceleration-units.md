---
category: Developers
title: "Is acceleration in g or in m/s²?"
mark_answered: true
---

**Question.** The device SDK and the cloud ingest page seem to disagree about acceleration units.

**Answer.** They do. The device SDK documents `linearAcceleration` in g with gravity removed, and its own graph example multiplies it by 9.8 to get m/s². The cloud ingest page and BrilliantWear's sensor list state m/s², about 9.81 on the upward axis at rest. The API stores the numbers you send and converts nothing.

Check on your own device: hold it still and read `acceleration`. A vector length near 1 means g. Convert before you upload (multiply by 9.80665) and record the unit you sent in `sensorConfig.units`.

The side-by-side table: [Data formats and units](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/data-formats.md#units-by-path).
