---
title: Switch between metric and imperial units
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/export-recordings.md
  - docs/guides/portal/create-an-account.md
---

# Switch between metric and imperial units

You choose metric or imperial in **Settings**, on the **Display** card. The choice changes how the portal shows measurements to you, not what it stores: stored data, downloads and the API stay metric.

## Before you start

- Be signed in to the portal.
- The choice is saved in the browser you are using, not on your account. On a new browser or a new computer you set it again. If you have never chosen, the portal picks imperial when the browser language is English with no country, or a US, Liberia or Myanmar setting, and metric otherwise.

## Steps

1. In the left menu, under **Account**, select **Settings**.
2. On the **Display** card, find the row **Units**.
3. Select **cm · m · kg** for metric, or **in · ft · lb** for imperial.

## Result

The portal changes at once, with no reload. Jump heights on **Today**, and on any other page that shows them, follow the setting: a jump of 25.4 cm (10.0 in) shows as 25.4 cm in metric mode and as 10.0 in in imperial mode, to one decimal place.

## What the setting does not change

- **Stored data.** Recordings and everything else the portal keeps are stored in metric units.
- **Downloads.** CSV and JSON files from [Download your recordings](export-recordings.md) keep the stored units.
- **The API.** It accepts and returns metric values only.
- **Pressure values.** They are raw sensor values, not a unit of force or pressure, so neither setting converts them.

## Switch the theme

The same **Display** card has a **Theme** row with three choices:

- **Device** follows your computer or phone and changes live when it changes between light and dark. The card shows which one applies right now.
- **Light** always uses the light theme.
- **Dark** always uses the dark theme.

The theme is also saved per browser. The **Language** row on the same card sets the language of the portal on this device. Text that is not translated yet appears in English.

## If it does not work

- **The setting goes back to the old value on another computer.** It is saved per browser. Choose it again there.
- **A number you expected to change did not.** Not every number in the portal is a length. Sensor values on a recording page and pressure values do not convert.
- **The setting is lost after you clear browser data.** Choose it again.

## Related

- [Download your recordings](export-recordings.md)
- [Create a BrilliantWear account](create-an-account.md)
