---
title: Get started with Data Lab
audience: run
product: app:datalab
last_verified: "2026-12-14 datalab@3c31b80"
related:
  - docs/guides/portal/create-an-organization.md
  - docs/guides/portal/invite-people.md
  - docs/troubleshooting/app-wont-connect-to-my-insoles.md
  - docs/guides/devices/insole-and-sense-at-a-glance.md
---

# Get started with Data Lab

Data Lab is for people who run insole research sessions. Sign in at datalab.brilliantwear.com as an owner or admin of an organisation, add a participant with a code and consent, choose a protocol, connect the insoles, and press **Begin session**.

Data Lab is not for wearers. Its sign-in page says "Operators only": platform admins, or owners and admins of the organisation that owns the participants. Results are wellness and performance information only.

## Before you start

- You need a BrilliantWear account that is an owner or admin of an organisation. If it is not, **Lab overview** shows "This account is not an owner or admin of any organisation, so it can't run Data Lab sessions." See [Create an organization](../portal/create-an-organization.md) and [Invite people](../portal/invite-people.md).
- Use desktop Chrome or Edge on macOS, Windows or ChromeOS for real devices. Data Lab says: "Use desktop Chrome or Edge on macOS / Windows / ChromeOS (not Safari or Firefox)."
- Put the laptop within about 3 m (10 ft) of the participant with a clear line to them. Data Lab's quality check suggests this when the delivered rate is low.
- Have a written consent form ready. Data Lab records that consent exists; it does not collect the form.
- To practise with no hardware and no account activity, add `?mock=1&sim=1` to the address. The sign-in page says this gives a demo backend and simulated devices, and nothing is sent.

## Steps

1. Open `https://datalab.brilliantwear.com/`. The page is titled **Sign in to Data Lab**. Select **Continue with BrilliantWear**, or type your email, select **Email me a code**, then type the 6-digit code under **Code** and select **Sign in**. If your account uses two-step sign-in, Data Lab says **This account uses two-step sign-in** and sends you to the BrilliantWear sign-in page. Your sign-in lasts for this browser tab only. Closing the tab signs you out.
2. The top of the page has five links: **Home**, **Participants**, **Protocols**, **Sessions** and **Coverage**. A **Metric** and **Imperial** switch changes how measurements show. Data Lab stores and sends metric values only.
3. Open **Participants** and select **Add participant**. The screen says "No participants yet" until you do.
4. Choose a **Cohort**: **S — Steady** (gait and balance), **B — Burst** (athletes, 13 and over, with guardian consent for under 18) or **X — other apps**.
5. Fill in the characteristics the protocols need. Each group says "Why we ask". Never type a name, initials, birthday, email or phone number. Data Lab checks free-text fields for these and refuses them.
6. Fill in **Consent**: **Consent form version**, **Date signed**, and whether the participant opted in to video. If the age is 13 to 17, tick that a parent or guardian signed and that the participant gave their own assent. Nobody under 13 takes part: Data Lab shows "Nobody under 13 takes part." and the server refuses the record.
7. Select **Add participant**. The server assigns a code such as S-001, B-001 or X-001. The link between a code and a real person stays offline with the study lead. Data Lab never holds it.
8. Open **Protocols**. Search by name, device or group, or use the category buttons. Each row shows the protocol's length in minutes, number of trials, version and devices it needs. Select **Run…**, choose the participant under **Choose participant…**, then select **Open runner**. Only participants eligible for that protocol are listed.
9. The runner has five steps. **1 Setup** is a checklist where you tick every item. **2 Devices** lists the roles the protocol needs. Select **Find insoles or Sense units…** and choose a device in your browser's list, one device per pick. Select the settings button to apply sensor settings. **Begin session** stays locked until every required device streams at 90% or more of its rate. **3 Session labels** holds required labels and the **Begin session** button.
10. After **Begin session**, **4 Trials** shows one **Start** button per trial. Each trial runs with a countdown and cues, and you can redo or mark a trial invalid. When all trials are saved, **5 Finish** uploads the session. The result reads **Session complete** with a server status and quality-check results.
11. Open **Sessions** to review it. Select a session to fill in labels after video review, check quality, or exclude it from datasets. The server re-runs the quality check after each save.
12. Open **Coverage** to see who to recruit next. A participant counts in a cell once they have a passing session of that protocol.

## Result

**Home**, titled **Lab overview**, shows recent sessions, QC status, coverage against targets, and the four numbers **Sessions, 7 days**, **QC passed**, **Values to fill** and **Waiting to upload**. **Start a session** takes you to **Protocols**.

Data you captured stays on the computer until it is uploaded. The card **On this computer: not uploaded yet** appears at the top of **Home** until it is. A session that stopped halfway resumes from **Home**.

## Privacy and consent as Data Lab does it

- Participants are codes only.
- Video is a separate opt-in on the consent form. Data Lab records the choice but does not stop you filming: if there is no opt-in on file the runner warns you to film only if the person agreed.
- Under 18 needs guardian consent and the participant's own assent. Lab data from minors never reaches public boards, and Data Lab says minors' video is kept 90 days.
- To withdraw a participant, open their page and select **Withdraw participant…**. Their sessions are excluded from every dataset that is not yet frozen. You can also choose to delete the recordings and their sensor data.

## If it does not work

- **"No Web Bluetooth in this browser".** Use desktop Chrome or Edge. See [My apps won't connect to my insoles](../../troubleshooting/app-wont-connect-to-my-insoles.md).
- **A device is "below rate".** Keep the laptop within about 3 m with a clear line, close other Bluetooth devices, and keep the tab in front. A device talks to one host at a time, so disconnect it from anything else first.
- **"No data from" a device during a trial.** Check the battery and distance, then redo the trial.
- **Sign-in fails with a 403 after an email code.** The account may need to use the BrilliantWear sign-in page.
- **"Too many Data Lab reads" or "changes".** The limits are 600 reads and 120 changes a minute per person. Wait a minute.

## Related

- [Create an organization](../portal/create-an-organization.md)
- [Invite people](../portal/invite-people.md)
- [My apps won't connect to my insoles](../../troubleshooting/app-wont-connect-to-my-insoles.md)
