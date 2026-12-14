---
title: View and annotate a recording
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/make-a-recording.md
  - docs/guides/portal/export-recordings.md
  - docs/guides/portal/create-an-organization.md
---

# View and annotate a recording

You open a recording from **Recordings** in the left menu. Its page shows when it was made, charts of the sensor values, and a **Pressure map**, and you can mark time windows with labels called annotations.

## Before you start

- Make a recording first: [Make a recording](make-a-recording.md).
- Be signed in. A recording shows to you if you made it. It also shows to the owners and admins of a team it was filed to.

## Steps

1. In the left menu, under **Data**, select **Recordings**. The list shows each recording's name, date, length and devices. A recording that is still going says **in progress**.
2. Select a recording. The page opens with its name at the top and a row showing **Started**, **Ended**, **Duration** and **Devices**.
3. To rename it, select the pencil button next to the name, type a new name and press Enter. The field is called **Recording name**.
4. Read **Sensor samples**. It counts the samples of three kinds: **Scalar (acc / gyro / mag / …)**, **Pressure (CoP)** and **Events**. CoP means center of pressure. Pressure values are raw sensor values, not kPa or newtons.
5. Look at the charts. The line under them reads "samples · drag to zoom · click to seek video · shift+drag to annotate · double-click to reset". Drag across a chart to zoom in. Double-click to reset the zoom.
6. Look at **Pressure map**. Click or drag on a chart to move the playhead, and the pads on the map change with it. The dot marks the center of pressure.
7. To annotate, hold Shift and drag across the time window on a chart. A **New annotation** box appears with the start and end of your window.
8. Type a name in **Label (e.g. stance phase, gait initiation)** and select **Save**. Select **Cancel** to drop it.

## Result

The window you marked is listed under **Annotations** with its label and time range. For each annotation you can select **Export CSV** or **Export JSON** to download only that time range, or **Remove** to delete the annotation.

## Walking annotations from steps

When you have no annotations, the page offers **Auto-annotate walking from steps**. Later the button reads **Auto from steps**. It builds walking windows from the step events in the recording. If it finds none, the page reports how many step events and skipped clusters it saw, for example "No usable walking windows found (3 step events, 1 skipped cluster)."

## Who can open it

Under the name, **Filed to** shows who can open the recording. **Only me** keeps the recording off your teams. Apps and studies you have approved still get what you allowed. If you belong to a team organization, you can choose that team there, and its owners and admins can then open the recording. You can choose **Only me** again to take it off the team. When you open a recording that a teammate filed to your team, the page shows **Recorded by** the person and the team, and you cannot rename it, annotate it or change who can open it. See [Control who can see your data](../../privacy/control-who-can-see-your-data.md) and [What your organization can see](../../privacy/what-your-organization-can-see.md).

## If it does not work

- **This recording could not load.** Reload the page. If it keeps failing, email info@brilliantwear.com with the recording's ID, which is the small code under its name.
- **The charts look thinner than the recording.** For a long recording, the charts show a thinned-out copy so the page stays quick. The CSV and JSON downloads keep every sample. See [Download your recordings](export-recordings.md).
- **You cannot annotate.** Recordings opened from a team you do not own are read only.
- **A recording is missing.** See [Recording will not save](../../troubleshooting/recording-wont-save.md).

## Related

- [Make a recording](make-a-recording.md)
- [Download your recordings](export-recordings.md)
- [Control who can see your data](../../privacy/control-who-can-see-your-data.md)
- [What your organization can see](../../privacy/what-your-organization-can-see.md)
