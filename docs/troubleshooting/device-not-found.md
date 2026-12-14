---
title: My device does not appear when I scan
audience: wear
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/set-up-a-device.md
  - docs/troubleshooting/bluetooth-unavailable.md
  - docs/troubleshooting/device-wont-register.md
---

# My device does not appear when I scan

If Chrome's list is empty or closes before you pick a device, check that the device is charged, any foot sensor is plugged in all the way, Bluetooth is on, and no other tab or app is connected to the device. Then press **Scan again**.

Chrome shows its own list of nearby devices when you press **Scan via Bluetooth**. The portal does not see inside that list. It reports only what Chrome says, so a closed list and an empty list can end with the same message.

## The setup guide says "No device was picked."

**Cause** Chrome's list closed before you chose a device. The portal gives three things to look at:

- Bluetooth is off. Chrome's list says so in its own words and fills in by itself once you turn Bluetooth on, so you can leave the list open.
- Chrome is not allowed to use Bluetooth in your computer's privacy settings. On a Mac, that is System Settings, Privacy & Security, Bluetooth.
- The list was empty.

**Fix** Fix what the list said, then press **Scan again**. If the list was empty, check that the device is charged, that a foot sensor is plugged in all the way, and that no other tab or app is connected to the device. Keep the device close to the computer. Insoles have no off switch and stay on until the battery runs out. If you are not sure an insole has charge, put it on its charger for a few minutes.

## The setup guide says "Couldn't connect to the device."

**Cause** You picked a device, but the connection did not come up.

**Fix** Move the device closer to the computer and scan again. If it keeps failing, close other apps that use the device.

## The setup guide keeps saying "Still working"

**Cause** The portal waits a long time on a device that is out of range. After about 20 seconds with no result it shows: "Still working. If Chrome's list has closed, press Scan again."

**Fix** Press **Scan again**.

## The setup guide says "Chrome didn't open its list."

**Cause** Chrome opens its list only when you press the button yourself.

**Fix** Press **Scan via Bluetooth** again.

## "Chrome can't find a Bluetooth adapter" or "Chrome isn't allowed to use Bluetooth here"

See [The browser cannot use Bluetooth](bluetooth-unavailable.md).

## A device I connected earlier is shown as already connected

**Cause** A device that is already connected to this computer is not in Chrome's list a second time. The setup guide lists it under **Already connected to this computer:**.

**Fix** Press **Use this one** next to it, or scan for another device.

## After pressing pads, nothing lights

This is the pad test later in the guide, not the scan.

**Cause** The device is connected but no readings arrive, or readings arrive and no pad answers. For an insole the portal says to check that it has charge. For Sense with a foot sensor it says to check that the foot sensor is plugged all the way into the device.

**Fix** Press harder with your thumb. If nothing lights, put an insole on its charger, or unplug and replug the foot sensor, then press **Check again**. If you do not use a foot sensor, press **Continue without one**. You can also press **Skip this check**.

If none of this helps, write to info@brilliantwear.com with the name of your device.

## Related

- [Set up a device](../guides/portal/set-up-a-device.md)
- [The browser cannot use Bluetooth](bluetooth-unavailable.md)
- [A device will not add to my account](device-wont-register.md)
