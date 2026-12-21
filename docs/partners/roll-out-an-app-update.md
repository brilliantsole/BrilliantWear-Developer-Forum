---
title: Roll out an app update
audience: run
product: fleet
last_verified: "2026-12-21 cloud_app@3949ddf"
related:
  - docs/partners/fleet-console.md
  - docs/partners/add-people-give-seats-ask-for-data.md
---

# Roll out an app update

A new version of an app is ready and you have hundreds of phones in the field. You want it to reach everyone, and you want to be able to stop it if something goes wrong. **Builds and channels** in the fleet console is where you do that. These are app builds only. The console is available to organizations BrilliantWear has set up; for the full model, see [Fleet console](fleet-console.md).

## Before you start

- You are an owner or admin of a fleet.
- Advancing, pausing and rolling back need a fresh sign-in with your password and authenticator code. The sign-in lasts 5 minutes.
- For the stability check to stop a wave by itself, operational telemetry must be on for your fleet. If it is off, the console says auto-advance is unavailable, and you decide each step yourself.

## Steps

1. Open **Builds and channels** from the left menu and choose the app at the top. The headline shows how far this version has reached, as a percentage of its seats. Each group runs the build it is set to, and a new build applies the next time the app starts.
2. Read the chart. Each line is one release travelling through your groups, one wave at a time. A small first wave goes to a pilot group, then a bigger one, then everyone. You can see which waves are done and which are next.
3. Look at the **Health gate**. It watches how many sessions end cleanly on the new build. If that number falls below the line, the wave stops by itself before the next group gets the update.
4. When you are happy, select **Advance**. The box explains that this opens the next wave and phones pick it up the next time they check in. Confirm and sign in again. The change is written to the audit trail with your name on it.
5. If something looks wrong, select **Pause**. No new phones move, and the ones already updated stay as they are. **Roll back** goes further: it moves the channel back to the previous build, so the next start uses the old version. Rolling back below a security floor needs a named reason. Both actions are audited.
6. Use channels to choose which build each group follows. **Stable** is the default. **Beta** suits a pilot group. **Pinned** holds a group on one exact version until you move it. Select a group's tag to change its channel, and for **Pinned** type the version. Groups below it follow, unless they have their own.
7. Watch it arrive. **Running** is phones already on the new version. **On** is phones set to it that will move at their next start. **Unknown** is phones that have not checked in for 7 days. Those are the ones to chase.
8. Open **Audit and export** to see every advance, pause and rollback, with who did it and when.

## Result

The new build is moving through your groups wave by wave, you know which phones are on it, and you can pause or undo it. Each step is on the audit record.

## If it does not work

- **The health gate says it is off.** Operational telemetry is off for your fleet. An owner can turn it on after seeing which events would flow. Until then, check each wave yourself.
- **Apps that are running an incident do not change build.** The new build applies at the next start, never mid-session.
- **Many phones show Unknown.** They have not checked in for 7 days. Find them under **People and seats** and ask the people to open the app.
- **Roll back asks for a reason.** The previous build is below a security floor. Give a named reason.

## Related

- [Fleet console](fleet-console.md)
- [Add people, give seats, ask for data](add-people-give-seats-ask-for-data.md)
