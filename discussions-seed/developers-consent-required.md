---
category: Developers
title: "Why does the API answer 403 CONSENT_REQUIRED?"
mark_answered: true
---

**Question.** My app has a valid API key and the right scope, but a read of a person's recordings answers 403 with CONSENT_REQUIRED.

**Answer.** Consent is a separate step the person takes. A key and a scope get your app permission to ask. The person's own consent record decides whether the answer is data. Without an active consent for that scope, the API answers `403 CONSENT_REQUIRED`, and no role bypasses it for an app. The same answer comes back for a user ID that does not exist.

The person grants consent from their own signed-in session. An app credential cannot grant it for them. When they withdraw it, the next request answers `403` again, and your app can hear about it through the `CONSENT_GRANTED` and `CONSENT_REVOKED` webhooks.

Details and the grant flow: [Scopes and consent](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/scopes-and-consent.md).
