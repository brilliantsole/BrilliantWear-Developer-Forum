---
title: Download your recordings
audience: [wear, run]
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/view-a-recording.md
  - docs/guides/portal/switch-units-and-theme.md
  - docs/guides/portal/make-a-recording.md
---

# Download your recordings

The portal downloads a recording as a CSV file or a JSON file, as a single self-contained HTML viewer, or, for up to 20 recordings at once, as a zip of CSV or JSON files. Every download keeps the stored metric units, whatever your units setting says.

## Before you start

- Be signed in and have at least one recording. See [Make a recording](make-a-recording.md).
- Downloads are the full sensor data. Treat the files as your own data: anyone you send one to can read it.

## Steps: one recording

1. In the left menu, under **Data**, select **Recordings**, then select the recording.
2. Scroll to the **Export** card at the bottom of the page.
3. Choose one of three buttons:
   - **Download CSV** gives one row per sample. It opens in Excel, Pandas and R.
   - **Download JSON** keeps the nested pressure-sensor arrays and the event payloads.
   - **Share viewer (HTML)** builds one HTML file with the video and the synced sensor charts. It works offline, and you can send it to anyone. If the session's video is large, the page first asks whether to build it anyway, because the file then becomes large and slow to open or email.
4. Wait while the button shows **Preparing…** or **Building…**. The file saves through your browser. A CSV or JSON file is named `recording-<recording-id>.csv` or `.json`.

## Steps: part of one recording

1. Open the recording and mark a time window as an annotation. See [View and annotate a recording](view-a-recording.md).
2. In the **Annotations** list, select **Export CSV** or **Export JSON** on that annotation.
3. The file holds only that time range and is named `recording-<recording-id>-range.csv` or `.json`.

## Steps: several recordings

1. Open **Recordings** in the left menu.
2. Tick the box at the left of each recording you want. The line **selected** shows the count. The boxes are on your own recordings. Choose **Mine** under **Whose recordings** if you see a team's list.
3. Select **Download zip (CSV)** or **Download zip (JSON)**.
4. Your browser saves `recordings-bulk-csv.zip` or `recordings-bulk-json.zip`. Inside, each recording is its own file named `recording-<recording-id>.csv` or `.json`.
5. Select **Clear** to remove the ticks.

A single download covers at most 20 recordings. With more ticked, the download is refused with the message "Bulk export limited to 20 recordings per request". Download in batches of 20 or fewer.

## Download your account data

**Settings** has a **Download** button in **Privacy & data**, next to **Download my data**. It saves a JSON file named `brilliantwear-export-<date>.json` with your profile, devices, recording metadata and consents. It does not hold the sensor data of your recordings, so download those with the steps above. See [Export or delete your data](../../privacy/export-or-delete-your-data.md).

## Result

The file is in your browser's downloads folder. All values are metric, as stored. APIs return the same stored units.

## If it does not work

- **Download failed.** A red message names the reason, such as **Export failed: 404**. Try again. If it keeps failing, email info@brilliantwear.com with the recording's ID.
- **A long recording is thinner on screen than in the file.** The charts and the share viewer show a thinned-out copy of a long recording. The CSV and JSON downloads include every sample.
- **No checkbox on a recording.** Recordings a teammate filed to your team have no box. You can open each one and use its **Export** card.

## Related

- [View and annotate a recording](view-a-recording.md)
- [Switch between metric and imperial units](switch-units-and-theme.md)
- [Export or delete your data](../../privacy/export-or-delete-your-data.md)
