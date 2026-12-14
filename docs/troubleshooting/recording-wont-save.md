---
title: A recording stopped or did not upload
audience: wear
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/make-a-recording.md
  - docs/guides/portal/view-a-recording.md
  - docs/troubleshooting/cannot-sign-in.md
---

# A recording stopped or did not upload

Keep the Chrome tab open and the computer awake until you press **Stop recording**. A recording goes up to your account every few seconds, so if a tab closes early you lose only what had not gone up yet. Look for the recording on the **Recordings** page.

## I closed the tab or the computer went to sleep during a recording

**Cause** Data goes up every few seconds from the open tab. A tab closed early, or a computer put to sleep, loses what had not gone up yet. What had gone up is saved.

**Fix** Open **Recordings** and look for the recording. The setup guide shows this reminder on its recording step when you open it again within a day of an unfinished recording: "Your last recording from this browser may have stopped early because the tab closed. Data goes up every few seconds, so what had gone up is saved." A recording stopped this way may be shorter than you expected. Start a new recording to capture the rest.

## A red message says "Ingest failing"

**Cause** The upload failed three times in a row. The message reads: "Ingest failing (3× in a row). Sensors still buffering locally — we'll catch up when the API recovers." The number counts the failures so far, and the message ends with the last error. It means the page could not reach BrilliantWear. The last error text is shown to help support.

**Fix** Keep the tab open. The portal keeps the readings in the page and retries every five seconds, and the message clears after a successful upload. Check your internet connection. If the message does not clear, write to info@brilliantwear.com with the last error text. If you think you were signed out, see [I cannot sign in](cannot-sign-in.md). The page holds at most 50,000 readings, and when that limit is passed the oldest are dropped, so do not leave a recording running while uploads fail.

## The recording did not start

**Cause** The setup guide says: "The recording didn't start. Check you are still signed in and the device is connected, then try again." Other messages you may see on the way: "No device is connected. Go back and scan again." and "A recording is already running on the Devices page. Stop it there first, then start again here."

**Fix** Do what the message says, then press **Start recording** again.

## Readings stop arriving while I record

**Cause** The screen shows "No readings are arriving from the device. The recording keeps running while we try again." On the Devices page the message names the device and says it is re-sending its sensor settings.

**Fix** Keep recording. If the device stays at 0 Hz, switch that device's Bluetooth connection off and on from its card on the Devices page. Without this, that device's data is missing from the recording.

## I pressed Stop and I am not sure it saved

**Cause** After you press **Stop recording** the button shows **Saving…** while the last readings go up and the recording is closed.

**Fix** Wait for **Saved. Your recording is ready to open.** in the setup guide, or **View Recording →** on the Devices page, then open it. See [View a recording](../guides/portal/view-a-recording.md).

## While recording, what the Devices page shows

The **Session Recording** panel shows how many devices are connected, the elapsed time and the number of frames so far. The setup guide shows **Uploaded so far** as a count of readings that rises while you record.

## Related

- [Make a recording](../guides/portal/make-a-recording.md)
- [View a recording](../guides/portal/view-a-recording.md)
- [I cannot sign in](cannot-sign-in.md)
