---
title: Make a recording
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/set-up-a-device.md
  - docs/guides/portal/view-a-recording.md
  - docs/guides/portal/export-recordings.md
---

# Make a recording

You record from the **Session Recording** card on the **Devices** page: connect each device over Bluetooth, select **Start Recording**, then **Stop Recording**. Keep the Chrome tab open until the recording says it is saved.

## Before you start

- Use Chrome or Edge on a computer, with Bluetooth switched on. The **Devices** page shows **Recording needs Chrome (Web Bluetooth)** if your browser cannot use Bluetooth.
- Have at least one device registered. If you have none, follow [Set up your first device in the portal](set-up-a-device.md), which also makes a first recording.
- Charge the devices and keep them close to the computer.

## Steps

1. In the left menu, under **Data**, select **Devices**.
2. Connect each device you want to record. Select a device card under **Your devices** to open it, then select **Connect via Bluetooth** and choose the device in Chrome's list. The open card shows **Bluetooth** as **Connected** when it is done. Devices you paired before can come back all at once with **⟳ Reconnect all** on the **Session Recording** card.
3. Check the **Session Recording** card. It says how many devices are connected, for example **2 devices connected**, and lists each one.
4. If a device chip shows a **placement…** menu, choose where the device is worn, for example **left foot** or **right foot**. When the chosen preset uses per-placement rates, the card says to assign a placement to every device, and **Start Recording** stays off until every device has one.
5. Optional: type a name in **Title (optional)**. You can rename the recording later.
6. Optional: if you belong to a team organization, a **File to** menu appears. With **Only me**, the recording is not filed to a team. Apps and studies you have approved still get what you allowed. With a team chosen, that team's owners and admins can open it too. The card says which of the two applies under the menu.
7. Select **Start Recording**, the button with a triangle before its label. The button shows **Starting…**, then the card shows the elapsed time and a frame count for each device.
8. Do the activity.
9. Select **Stop Recording**, the button with a square before its label. The button shows **Saving…**.

## Result

The button returns to **Start Recording** and **View Recording →** appears next to it. Select it to open the recording. The recording is also listed under **Recordings** in the left menu. After a stop, the card may show a capture-quality report for the devices. Read [View and annotate a recording](view-a-recording.md) for what to do next.

## If it does not work

- **You cannot select Start.** No device is connected, or a device still needs its placement. Connect a device, or choose a placement for each chip.
- **No data from a device.** The card says **No data from** the device and that it is sending its sensor settings again. If it stays at 0 Hz, disconnect that device and connect it again. The recording keeps running.
- **A recording is already running on the Devices page.** If the setup guide says so, stop it on the **Devices** page first.
- **You closed the tab during a recording.** Data goes up every few seconds, so what had gone up is saved. Check **Recordings**.
- **The recording does not appear.** See [Recording will not save](../../troubleshooting/recording-wont-save.md).
- **The device is not in Chrome's list.** See [Device not found](../../troubleshooting/device-not-found.md).

## Related

- [Set up your first device in the portal](set-up-a-device.md)
- [View and annotate a recording](view-a-recording.md)
- [Download your recordings](export-recordings.md)
