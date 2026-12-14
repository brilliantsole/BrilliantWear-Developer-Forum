---
category: Developers
title: "My relay viewer connects but sees no devices"
mark_answered: true
---

**Question.** My viewer connects to the relay and prints nothing. The hub is running.

**Answer.** Ask the hub for its device list after you connect. A hub announces its devices once, so a viewer that joins later hears nothing until it asks. With `@brilliantwear/sdk`, call `listDevices()` after `connect()`, then read `bw.devices`. The answer fills `bw.devices` and fires no event, so poll it for a moment.

Also check three things: the viewer uses the same session ID as the hub, the hub is signed in to the same account, and your ticket is fresh. A ticket works once and lasts 30 seconds, so turn the SDK's own reconnect off when you connect with one.

A runnable example with a local mock relay and hub simulator, no account needed: [Connect through the relay](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/connect-through-the-relay.md).
