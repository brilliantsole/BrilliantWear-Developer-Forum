---
title: Run a study in Data Lab
audience: run
product: app:datalab
last_verified: "2026-12-21 datalab@3c31b80"
related:
  - docs/guides/apps/get-started-with-data-lab.md
  - docs/guides/portal/invite-people.md
  - docs/troubleshooting/app-wont-connect-to-my-insoles.md
---

# Run a study in Data Lab

Running a study means consent, clean data and a file you can analyze. Data Lab is the browser app for all three. This page takes one participant from sign-up to export. The steps were recorded in a practice lab with made-up participants and simulated insoles. For setup, sign-in and browser requirements, see [Get started with Data Lab](get-started-with-data-lab.md).

## Before you start

- You are an owner or admin of an organization, and you are signed in to Data Lab.
- Your consent form is ready. Data Lab records its version, the date signed and the video choice.
- For real insoles, use desktop Chrome or Edge, so the browser can ask which Bluetooth devices to use.

## Steps

1. Open the **Lab overview**. It shows recent sessions, quality checks and how close you are to your recruitment targets. Every participant is a code. Data Lab never asks for a name.
2. Open **Participants** and select **Add participant**. Choose the cohort, then fill in the measurements your protocol needs. Never type a name, initials, birthday, email or phone number. The server gives the participant a code, such as S-001, and that code is all anyone sees.
3. On the same form, fill in **Consent**: the version of the consent form and the date it was signed. Video is a separate box. Tick it only for people who opted in.
4. Open **Protocols**. Search by name, device or group. Each protocol says what it captures and which devices it needs. Pick one, select **Run…**, choose your participant and select **Open runner**.
5. The runner has five steps. Start with the setup checklist: equipment, the room and the participant. Consent on file is one of the items. Then open **Devices** and select **Apply sensor settings & check**. A protocol cannot start until every required device is streaming at the rate it needs.
6. With real insoles, the browser asks which Bluetooth devices to use, and they appear here with the same check. With simulated devices you can learn the screens first.
7. Fill in the session labels. **Footwear** is required. Select **Begin session**. Each trial has its own **Start** button. Select it, wait for the countdown and have the participant walk. Save the trial if it went well, or redo it. If you mark a trial invalid, you say why. Every choice stays on the record.
8. When every trial is saved, select **Finish** to upload the session. Data Lab runs its quality check and marks the session pass, warn or fail. Open the session under **Sessions** to see why. You can add labels after video review, and the check runs again.
9. To take the data home, open the session and select **Download export**. You get one JSON file for that session, with the raw samples, the labels and the device setup. The file names the participant by code only.
10. Open **Coverage** to see your targets, such as age and sex. **Recruit next** lists the groups you still have to fill. **Screening checklist** prints the questions to ask on the phone.

## Result

One participant has a code, a recorded consent, a saved session with a quality result, and a JSON file you can analyze.

## If it does not work

- **Begin session stays disabled.** Something required is missing: a device that is not streaming at its rate, a required label such as **Footwear**, or consent. Read the message under the button.
- **The recruitment list is empty.** Recruitment targets are set by the server, not in the app. If **Home** says there are no targets, ask the person who set up your organization.
- **You need the whole study in one file.** Data Lab exports one session at a time. Download each session as you finish it.
- **Insoles do not appear.** See [My app does not connect to my insoles](../../troubleshooting/app-wont-connect-to-my-insoles.md).

## Related

- [Get started with Data Lab](get-started-with-data-lab.md)
- [Invite people to your organization](../portal/invite-people.md)
