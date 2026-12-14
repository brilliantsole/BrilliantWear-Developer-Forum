---
title: Install the SDKs
audience: [build, ai]
product: sdk
last_verified: "2026-12-14 brilliantwear@0.0.10 @brilliantwear/sdk@0.1.0"
related:
  - docs/developers/overview.md
  - docs/developers/quickstart-web-bluetooth.md
  - docs/developers/licenses.md
---

# Install the SDKs

BrilliantWear publishes two JavaScript packages. Install `brilliantwear` to talk Bluetooth to a device from a browser or Node. Install `@brilliantwear/sdk` to read a device through a hub or the cloud relay. Most apps need only one of them.

## Before you start

- Node 18 or later for builds and scripts. Node 22 or later if you want a built-in `WebSocket` for `@brilliantwear/sdk` (Node 18 and 20 need one line, shown below).
- A Chromium browser for Web Bluetooth.
- Both packages are ES modules. Neither needs a build step to try.

## Steps

1. Choose the package.

   | You want | Package | Latest on 14 Dec 2026 |
   |---|---|---|
   | Bluetooth straight to a device, in a page or in Node | `brilliantwear` | 0.0.10 |
   | A hub or the cloud relay as the source of frames | `@brilliantwear/sdk` | 0.1.0 |

2. Install with npm.

   <!-- doctest: run cwd=@tmp slow timeout=600 -->
   ```bash
   npm install brilliantwear
   npm install @brilliantwear/sdk
   ```

3. Or load the device SDK in a page with no install.

   <!-- doctest: fetch module url=https://unpkg.com/brilliantwear@0.0.10/build/brilliantwear.module.js -->
   ```html
   <script type="module">
     import * as BW from "https://unpkg.com/brilliantwear@0.0.10/build/brilliantwear.module.js";
     console.log(Object.keys(BW).length, "exports");
   </script>
   ```

4. In Node 18 or 20, give `@brilliantwear/sdk` a `WebSocket`. The package uses the global one, which Node 22 provides. For older Node, install `ws` and add this line before you connect:

   <!-- doctest: js mode=module append=ws-global -->
   ```js
   import { WebSocket } from "ws";
   globalThis.WebSocket ??= WebSocket;
   ```

## Result

`npm ls brilliantwear @brilliantwear/sdk` lists the versions you installed. In a browser, the console shows the export count (more than 100). Nothing connects to a device until you ask it to.

## If it does not work

- **`npm install brilliantsole` installs something old.** `brilliantsole` is the earlier name of `brilliantwear`; its last version is 0.0.79. Install `brilliantwear`.
- **`WebSocket is not defined` in Node.** Add the two lines in step 4.
- **The page shows `Cannot use import statement outside a module`.** Use `<script type="module">`.
- **`@brilliantwear/sdk` has no README on npm.** This page and [Connect through the relay](connect-through-the-relay.md) are its documentation.

## Related

- [Get first data over Web Bluetooth](quickstart-web-bluetooth.md)
- [Device SDK reference](device-sdk-reference.md)
- [Licenses](licenses.md)
