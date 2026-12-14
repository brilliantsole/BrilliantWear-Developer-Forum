---
title: I cannot sign in
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@c54c050e"
related:
  - docs/guides/portal/create-an-account.md
  - docs/guides/portal/reset-your-password.md
  - docs/guides/portal/turn-on-two-step-sign-in.md
---

# I cannot sign in

Most sign-in failures at https://portal.brilliantwear.com/ come from an unverified email address, a wrong password, a short lock after repeated failures, or a wrong two-step code. Find the message you see below.

## It says "Please verify your email before logging in"

**Cause:** You created the account but did not open the verification link we emailed, or the link is invalid or expired. The portal checks this only after your password is correct.

**Fix:**

1. Enter your email address in **Email address**.
2. Select **Send the verification link again**. This link appears under the red message. A new message then says a new link is on its way if that address has an account waiting for verification.
3. Open the email with the subject **Verify your Brilliant Wear account** and select **Verify my email**. Look in your spam folder if it is not in your inbox.
4. Sign in again.

A new link is sent at most 3 times an hour for one address, and at least 60 seconds apart. If you opened an old link, the sign-in page says **That verification link is invalid or expired. Enter your email below and ask for a new one.** Do the same steps.

## It says "Invalid email or password"

**Cause:** The email or the password does not match an account. The email is not case sensitive. The same message appears when no account exists for the address.

**Fix:** Check both fields for typing errors. If you never created an account with that address, [create one](../guides/portal/create-an-account.md). If you do not know the password, see [Reset your password](../guides/portal/reset-your-password.md). Keep count: ten failed attempts lock the account.

## It says my account is locked

**Cause:** The sign-in failed 10 times within 15 minutes for that email address, which includes wrong two-step codes. The portal then refuses sign-in with the message **Account is locked due to too many failed login attempts**, and emails you a notice that the account is locked.

**Fix:** Wait 15 minutes and try again. The lock email also links to the password-reset page, so you can [reset your password](../guides/portal/reset-your-password.md) instead of waiting. The lock ends by itself, and attempts you make while it is on do not lengthen it. If you are sure you know your password, type it carefully on the next try.

## It asks for a code and mine is refused

**Cause:** Your account has two-step sign-in on. After your password, the page says **This account uses two-step sign-in.** and shows **Authentication code**. The code you typed is wrong, is from a step already used, or came from a phone with the wrong time.

**Fix:**

1. Type the current 6-digit code from your authenticator app. Spaces and dashes are ignored.
2. If the message says **This code was just used. Wait for the next one and try again.**, wait for the app to show a new code. <!-- check:skip -->
3. If your phone's clock is wrong, set it to update automatically. A code is accepted from the step before or after the current one.
4. If the message says **Too many wrong codes. Please try again in a few minutes.**, wait. After 5 wrong codes in 15 minutes, no code is accepted until the 15 minutes pass. Wrong codes also count toward the lock above.

## I lost my authenticator app

**Cause:** Your phone is lost, broken or reset, so you have no codes.

**Fix:** Use a backup code. In **Authentication code**, type one of the eight backup codes you saved when you turned on two-step sign-in. A backup code is 10 characters, uses the digits 0 to 9 and the letters A to F, and works once.

Once you are in, you can make a new set from **Settings**, but the **Regenerate backup codes** and **Disable 2FA** buttons ask for a 6-digit code from the authenticator app. The portal does not accept a backup code there. If you have no backup codes left and no app, you cannot sign in by yourself. Email info@brilliantwear.com from the address on the account.

## It says my session expired

**Cause:** You were signed in, and the portal could no longer renew your session. This happens after a long time away, after you used **Sign out of all devices**, or after a password change signed your other browsers out.

**Fix:** Sign in again. The page says **Your session expired. Please sign in again to continue.** above the form.

## I forgot my password

**Cause:** You no longer know the password.

**Fix:** On the sign-in page select **Forgot your password?**, enter your email address and open the link we email you. See [Reset your password](../guides/portal/reset-your-password.md).

## Related

- [Create a BrilliantWear account](../guides/portal/create-an-account.md)
- [Reset your password](../guides/portal/reset-your-password.md)
- [Turn on two-step sign-in](../guides/portal/turn-on-two-step-sign-in.md)
