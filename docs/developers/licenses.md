---
title: Licenses
audience: [build, ai]
product: sdk
last_verified: "2026-12-14 brilliantwear@0.0.10 @brilliantwear/sdk@0.1.0"
related:
  - docs/developers/install-the-sdks.md
  - docs/developers/overview.md
---

# Licenses

Every version of the BrilliantWear JavaScript packages on npm today is licensed under the MIT license. The device SDK's public source repository now carries a Business Source License 1.1 for its own future versions, starting at 0.1.0 of the device SDK (`brilliantwear`). That is a different number from `@brilliantwear/sdk` 0.1.0, which is a separate package and is MIT on npm. A published version keeps the license it was published under, so check the `license` field of the exact version you install.

## Packages

| Package | Latest on npm, 14 Dec 2026 | License of that version |
|---|---|---|
| `brilliantwear` (device SDK) | 0.0.10 | MIT |
| `brilliantsole` (the device SDK's earlier name) | 0.0.79 | MIT |
| `@brilliantwear/sdk` (hub and relay client) | 0.1.0 | MIT |

Check any version yourself:

<!-- doctest: run expect-stdout="^MIT" -->
```bash
npm view brilliantwear@0.0.10 license
```

## Source repository

The device SDK's public repository, `brilliantsole/BrilliantWear-JavaScript-SDK`, says in its README that the source is available under the Business Source License 1.1 starting with version 0.1.0 of the device SDK, which no version on npm carries as of 14 Dec 2026. Releases before 0.1.0 remain MIT, and the repository's `examples` folder remains MIT. Each version converts to the GNU General Public License, version 2 or later, four years after it is published.

Under that license you can use, modify and ship the code:

- on BrilliantWear devices and on devices on BrilliantWear's list of authorized devices;
- in apps, services and tools that talk to those devices, on any phone, computer or server;
- for personal, academic and non-profit purposes on any hardware;
- for development, testing, evaluation and prototyping on any hardware.

A commercial license is needed to run the code in a shipping product on hardware that is not an authorized device. Ask `licensing@brilliantwear.com`.

## What this means for you

- **You build an app for BrilliantWear insoles or Sense.** The license lets you ship it commercially. You do not need a separate license.
- **You build hardware of your own and want to run the SDK on it.** Write to `licensing@brilliantwear.com` first.
- **You use the published npm versions.** They are MIT today.

This page is a summary, not legal advice. The license texts in each repository and package are what applies.

## This repository

The documentation and examples in this repository are under the MIT license in the repository's `LICENSE` file.

## Limits

- The list of authorized devices is referred to by the license. This page does not reproduce it.
- The cloud API has its own terms of use, separate from the SDK licenses.

## Related

- [Install the SDKs](install-the-sdks.md)
- [Contributing](../../CONTRIBUTING.md)
