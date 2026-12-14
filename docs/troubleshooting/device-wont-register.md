---
title: A device will not add to my account
audience: wear
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/set-up-a-device.md
  - docs/troubleshooting/device-not-found.md
  - docs/guides/devices/insole-and-sense-at-a-glance.md
---

# A device will not add to my account

A connected device can still record when it is not on your account. If the setup guide says a device is registered to another account, already on your account, or would replace another, the sections below say what each message means and what to do.

When you press **Add to my account**, the portal registers the device under its Bluetooth name, which is also its serial number, with the type and side you confirmed. Two things follow from that: a name belongs to one account at a time, and registering a device replaces any other device of the same type and side that your account holds (Sense, registered as a generic sensor, replaces nothing).

## Registering this device would replace another

**Cause** Your account already has another device of the same type and side, for example a second left insole. The portal says: "Your account already has a [kind]: [name]. Registering this one as a [kind] replaces it: the old one leaves your account, and any fleet it is in." The replacement does not happen until you choose it.

**Fix** Choose one:

- **Keep the one I have.** Nothing on your account changes. The new device stays connected and can still record.
- **Replace it with this device.** The old device leaves your account and any fleet it was in. The new device is not added to that fleet for you.
- **Change the details.** Go back and change the type or the side, if you set the wrong one.

If you kept the old device, you can later press **Register it after all, replacing** the old device's name.

## This device is registered to another account

**Cause** Someone else registered this device first. The server answers "Device is already registered to another user". The setup guide says: "Connected, and you can record with it. This device is registered to another account, so it is not on yours and cannot be added to your organization's fleet."

**Fix** If a colleague registered it, nothing is wrong and you can record with it. If nobody you know did, write to info@brilliantwear.com with the device name. The portal cannot move a device out of another account for you.

## "[name] is already on your account"

**Cause** The server answers "You already own this device" when you register a name your account already holds. This is fine if you are setting up the same device again. The portal also warns that two devices that share a name cannot both be registered, so if this is a second device with the same name, only one of them is on your account.

**Fix** If it is the same device, you are all set. If it is a second device with a duplicate name, the portal says the second device was not registered but can still record. Write to info@brilliantwear.com with the name before you set up more devices.

## "Connected, but we couldn't add it to your account"

**Cause** The registration request failed. The portal shows the error text under the message. The device is connected and will still record.

**Fix** Press **Try registering again**. If the same text appears, press **Change the details** to check the type and side, or carry on and record. If it keeps failing, write to info@brilliantwear.com with the error text.

## The type or the side is wrong

**Cause** The portal reads the type and side from the device. An insole's foot is read from the insole and cannot be changed. For Sense the portal suggests a side from the device name, and you can change it. A Sense unit is registered as **Brilliant Sense (Generic Sensor)**, and a generic sensor is saved with no side.

**Fix** On the review screen, change **Type** or **Side**, then press **Add to my account**.

## Related

- [Set up a device](../guides/portal/set-up-a-device.md)
- [My device does not appear when I scan](device-not-found.md)
- [Insoles and Sense at a glance](../guides/devices/insole-and-sense-at-a-glance.md)
