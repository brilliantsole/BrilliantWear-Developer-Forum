---
category: Developers
title: "Can my app stream a person's live data through the relay?"
mark_answered: true
---

**Question.** My coaching app has been approved by a person. Can it attach to the relay and read their insoles live?

**Answer.** Not today. The relay carries a person's own devices to their own sign-in. An app that a person has only approved cannot attach as a viewer, because the relay sends one stream to every viewer and cannot enforce one app's scopes. An app can attach as a viewer only when you act for yourself and are an accepted member of the organization that registered it.

To read a person's data with their consent, use the REST API, with their consent record and your scopes: record on the device or phone, ingest, then read the recording back. See [Scopes and consent](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/scopes-and-consent.md).

The rule in full: [Relay WebSocket reference](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/relay-websocket.md#who-may-connect).
