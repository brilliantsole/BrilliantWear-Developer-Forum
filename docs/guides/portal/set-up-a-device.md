---
title: Set up your first device in the portal
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/make-a-recording.md
  - docs/guides/portal/view-a-recording.md
  - docs/guides/portal/add-devices-to-the-fleet.md
  - docs/troubleshooting/cannot-sign-in.md
---

# Set up your first device in the portal

The **Set up a device** guide on the **Devices** page finds your insole or Brilliant Sense over Bluetooth, adds it to your account and saves a first recording, in a few short screens. You need Chrome or Edge, and you close the guide at any step without changing anything.

## Before you start

- Use Chrome or Edge on a computer. The portal's browser check also accepts Chrome and Edge on Android. It refuses Safari, Firefox and every browser on an iPhone or iPad, because they cannot use Web Bluetooth. Brave ships with Web Bluetooth switched off, so the check refuses it too. The page must be the https address https://portal.brilliantwear.com/.
- Be signed in. If you have no account, see [Create a BrilliantWear account](create-an-account.md).
- Switch Bluetooth on for your computer.
- Charge the device. Insoles have no off switch and stay on until the battery runs out. If you are not sure an insole has charge, charge it first. For a Brilliant Sense that uses a foot sensor, plug the foot sensor in all the way, left or right. A loose plug is the usual reason a pad stays dark. For the devices themselves, see [Insole and Sense at a glance](../devices/insole-and-sense-at-a-glance.md).

## Steps

1. In the left menu, under **Data**, select **Devices**.
2. Select **Set up a device**. A window titled **Set up a device** opens with a row of progress marks. The same window opens if you go to https://portal.brilliantwear.com/devices?setup=1 . **Skip for now** at the top right closes it at any step and leaves the page as it was.
3. **Check your browser.** The window lists **Browser**, **Web Bluetooth** and **Bluetooth adapter**. When it says **This browser can connect your device.**, select **Continue**. If **Bluetooth adapter** says **Not available**, see [Bluetooth is not available](../../troubleshooting/bluetooth-unavailable.md). If it says **Can't tell**, carry on and make sure Bluetooth is switched on.
4. **Get the device ready.** Under **What are you setting up?** choose **Sense with a foot sensor**, **Sense on its own** or **Insole**. Choosing **Sense on its own** leaves out the pad check and the left or right step. Select **My device is ready**.
5. **Find your device.** Select **Scan via Bluetooth**. Chrome opens its own list of nearby devices. Choose yours and keep it close to the computer. The window shows three rows: **Pick your device in Chrome's list**, **Connect and read its details** and **Add it to your account**.
6. **Check the details, then add it.** The window shows **Name it registers under**, **Type** and **Side**. Change the type or side only if one is wrong. Select **Add to my account**.
7. If the window says **Registering this device would replace another.**, your account already holds a device of that kind. Choose **Keep the one I have**, **Replace it with this device** or **Change the details**. Registering an insole replaces any other insole of the same side on your account, and the old one leaves your account and any fleet it is in.
8. When the window says **Registered to your account.**, select **Continue**.
9. **Press the pads.** This step appears for an insole and for a Sense with a foot sensor. Press the pads with your thumb. A pad lights while you press it and keeps a ring once it has answered. When the window says **Enough pads answered.**, select **Continue**. To go on without the check, select **Skip this check**.
10. **Left or right.** This step appears for a device with pads. If the window asks **Which foot is it?**, choose **Left foot** or **Right foot**, then select **Continue**. An insole reports its own side: the window says, for example, **This is the left insole.** and you only select **Continue**.
11. **First recording.** Select **Start recording**. Move or press the device for about ten seconds. Select **Stop recording**. Keep the Chrome tab open and the computer awake until you press **Stop recording**, because data goes up every few seconds and a tab closed early loses what had not gone up.
12. **All set.** The window lists what it checked. Select **View recording →** to open the recording, **Set up another device** to set up the other foot, or **Back to Devices** to close the window.

## Result

The window says **Your device is set up.** and shows ticks for **Connected**, **Pads answering** (or **Pad check skipped**), **Set as the left foot** or right foot, and **First recording saved**. Your device now appears under **Your devices** on the **Devices** page, and the recording appears under **Recordings**.

## If it does not work

- **This browser can't connect devices.** Open the portal in Chrome or Edge on a computer. The window offers **Open in Chrome** or **Copy link**. On an iPhone or iPad this is not possible, because no browser there can use Web Bluetooth. You can still sign in, open your recordings and download them.
- **No device in Chrome's list.** See [Device not found](../../troubleshooting/device-not-found.md).
- **The device connects but is not added to your account.** See [Device will not register](../../troubleshooting/device-wont-register.md). The guide may show a link to message someone about this. Write to info@brilliantwear.com instead and give the device's name.
- **The pad check shows no pad answering.** Press harder with your thumb. If nothing lights, check that the insole has charge, or unplug a foot sensor and plug it back in, then select **Check again**.
- **The recording did not save.** See [Recording will not save](../../troubleshooting/recording-wont-save.md).

## Related

- [Make a recording](make-a-recording.md)
- [View and annotate a recording](view-a-recording.md)
- [Add devices to your organization's device fleet](add-devices-to-the-fleet.md)
- [Insole and Sense at a glance](../devices/insole-and-sense-at-a-glance.md)
