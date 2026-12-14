---
title: Turn on two-step sign-in
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/create-an-account.md
  - docs/guides/portal/reset-your-password.md
  - docs/troubleshooting/cannot-sign-in.md
---

# Turn on two-step sign-in

Two-step sign-in adds a 6-digit code from an authenticator app to your password. You turn it on in **Settings**, and you must save the eight backup codes shown during setup, because they are your way in if you lose the app. It is off until you turn it on.

## Before you start

- Install an authenticator app on your phone that reads QR codes and makes 6-digit time-based codes (TOTP). Any such app works.
- Be signed in to the portal.
- Have somewhere safe ready for eight backup codes, such as a password manager.

## Steps

1. In the left menu, under **Account**, select **Settings**.
2. Find the card titled **Two-factor authentication**. Its badge reads **Off**. Select **Enable 2FA**.
3. Under **1. Scan with your authenticator app**, scan the QR code with your app. If you cannot scan, the line starting **Manual entry:** gives the setup address to type into the app.
4. Under **2. Save your backup codes**, copy all eight codes and store them. Each code is 10 characters made of the digits 0 to 9 and the letters A to F. Each works once.
5. Under **3. Enter the 6-digit code**, type the code your app now shows.
6. Select **Verify & enable**.

## Result

The badge on the card changes to **Enabled**. From now on, signing in asks for a code after your password. To test it, sign out and sign in again:

1. Enter your email and password and select **Sign in**.
2. The page says **This account uses two-step sign-in.** A field named **Authentication code** appears.
3. Type the 6-digit code from your app, or one backup code, and select **Sign in** again. Spaces and dashes in a code are ignored.

## Change or turn off two-step sign-in

The card shows a **TOTP code** field once two-step sign-in is on. Type the current 6-digit code from your authenticator app there, then choose:

- **Regenerate backup codes** to get eight new codes. The page shows them under **New backup codes (old ones are void):**. Save them before you leave.
- **Disable 2FA** to turn it off.

Both buttons take a code from the app. The field accepts 6 digits only, so a backup code does not work here.

## If it does not work

- **Invalid TOTP code** during setup. Check your phone's clock is set automatically. Codes change every 30 seconds, and the portal accepts the code from one step before or after. Try the next code.
- **This code was just used. Wait for the next one and try again.** A code works once. Wait for the app to show a new one. <!-- check:skip -->
- **Too many wrong codes. Please try again in a few minutes.** After 5 wrong codes in 15 minutes the portal stops accepting codes until the 15 minutes are over.
- **You closed the page before step 6.** Two-step sign-in is not on until you select **Verify & enable**. Select **Enable 2FA** again to start over. Starting over replaces the earlier QR code and backup codes.
- **You lost your authenticator app.** See [I cannot sign in](../../troubleshooting/cannot-sign-in.md#i-lost-my-authenticator-app).

## Related

- [Create a BrilliantWear account](create-an-account.md)
- [Reset your password](reset-your-password.md)
- [I cannot sign in](../../troubleshooting/cannot-sign-in.md)
