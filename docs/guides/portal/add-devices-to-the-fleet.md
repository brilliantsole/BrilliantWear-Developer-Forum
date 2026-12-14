---
title: Add devices to your organization's device fleet
audience: run
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/create-an-organization.md
  - docs/guides/portal/set-up-a-device.md
  - docs/guides/portal/invite-people.md
---

# Add devices to your organization's device fleet

The device fleet is the organization's list of the devices its team uses. You add a device from the **Device fleet** tab, and only the account that registered the device can add it.

## Before you start

- You must be an owner, an admin or a fleet manager of the organization. See [Create an organization](create-an-organization.md).
- The device must be registered to your own account, which is the account you are signed in to. Set it up first if it is not: [Set up your first device in the portal](set-up-a-device.md). A device a colleague registered stays on their account, so that colleague adds it, and only an owner, admin or fleet manager of the organization can add devices.
- The device must be active. A device with a transfer pending cannot be added.
- A device can be in one fleet at a time.

Adding a device lets the organization's owners and admins see it in the fleet list and assign it to a member. Read [What your organization can see](../../privacy/what-your-organization-can-see.md) before you add one.

## Steps

1. In the left menu, under **Account**, select **Organizations**, and choose the organization if you have more than one.
2. Select the **Device fleet** tab. It says how many devices are in the fleet.
3. Select **Add device**. The card **Add device to fleet** opens.
4. Under **Select a device**, choose your device. The list shows each device's type, side and ID.
5. Optional: type a note in **Notes**, such as a serial tag or storage location.
6. Select **Add to fleet**. The button shows **Adding…**.

If your device is not in the list, select **Don't see your device? Enter ID manually** and type the serial number or device ID in **Device ID**. **← Back to device picker** returns to the list.

## Result

The device appears in the fleet list with the badge **Available**. The tab counts it, for example **1 device in fleet**.

## Hand a device to a member and take it back

- Select **Assign** on a fleet device. Type the member's email or ID in **Assign to user (email or ID)** and select **Assign**. The person must be a member of the organization. The device then shows **Assigned**, with that person.
- Select **Return** to make it **Available** again.
- Select **Remove** to take it out of the fleet. Owners and admins can remove. A device that is assigned must be returned first.

A device leaves the fleet by itself when its registration ends, for example when it is transferred to someone else, deregistered, or replaced when you register another insole of the same side.

## If it does not work

- **You can only add a device that is registered to your own account.** The device is registered to someone else, or not registered. Register it from your account, or ask its owner to add it.
- **Device is already in this organization's fleet.** Nothing to do.
- **Device is already in another organization's fleet.** Remove it from that fleet first.
- **This device is not active (a transfer may be pending), so it cannot be added to a fleet.** Finish or cancel the transfer on the **Devices** page.
- **No registered devices available.** Your account has no active device outside a fleet. Set one up, or enter an ID.
- **This action requires role: OWNER or ADMIN or FLEET_MANAGER.** Your role in this organization is member. Ask the organization's owner about your role.

## Related

- [Set up your first device in the portal](set-up-a-device.md)
- [Invite people to your organization](invite-people.md)
- [What your organization can see](../../privacy/what-your-organization-can-see.md)
