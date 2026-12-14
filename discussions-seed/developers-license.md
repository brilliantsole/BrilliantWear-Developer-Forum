---
category: Developers
title: "Which license applies to the BrilliantWear SDK?"
mark_answered: true
---

**Question.** The npm page says MIT and the GitHub README mentions the Business Source License. Which is it?

**Answer.** Both are true, for different versions. Every version of `brilliantwear` and `@brilliantwear/sdk` on npm on 14 Dec 2026 is MIT. The device SDK's public source repository says that new versions from 0.1.0 are under the Business Source License 1.1, while releases before 0.1.0 and the repository's examples folder stay MIT. A published version keeps the license it was published under.

Check the exact version you install:

```bash
npm view brilliantwear@0.0.10 license
```

The table and the details: [Licenses](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main/docs/developers/licenses.md).
