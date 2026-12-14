---
title: Export or delete your data
audience: wear
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/export-recordings.md
  - docs/privacy/control-who-can-see-your-data.md
  - docs/privacy/what-the-devices-measure.md
  - docs/guides/portal/create-an-account.md
---

# Export or delete your data

In the portal, open **Settings** and find the card **Privacy & data**. **Download** saves a JSON file of your account data to your computer at once. **Request deletion** starts an account deletion that only goes ahead after you confirm by email, and it runs 24 hours after you confirm. You can cancel until then.

## Before you start

- Sign in to the portal at portal.brilliantwear.com. In the left menu, under **Account**, select **Settings**, then scroll to **Privacy & data**.
- For deletion, you need access to the email inbox of the account. The confirmation link goes there.
- A download holds your account data and recording details, not the sensor values. For those, see [Export recordings](../guides/portal/export-recordings.md).

## Steps

### Download your data

1. In **Privacy & data**, find **Download my data**. Its note reads "JSON export: profile, devices, recording metadata, consents."
2. Select **Download**. The button shows **Preparing…**, then your browser saves a file named `brilliantwear-export-` followed by today's date, for example `brilliantwear-export-2026-12-14.json`. Nothing is emailed.

The file contains your profile (email address, whether it is verified, plan, whether two-step sign-in is on, your CCPA setting, language, storage used, the date you joined), the organizations you belong to and your role, your devices, one entry for each recording with its title, start, end and length, your consents, your study enrolments, your sign-in identities, and a section for each BrilliantWear app you use. Sensor values are not in the file, because they can be very large.

### Ask for your account to be deleted

1. In **Privacy & data**, find **Delete my account** and select **Request deletion**.
2. Your browser asks: "Request account deletion? We will email you a link to confirm. Nothing is deleted until you confirm, and after you confirm your account is deleted 24 hours later. You can cancel until then." Select OK.
3. Open the email "Confirm your Brilliant Wear account deletion", sent to the address on your account. Open its link within 24 hours.
4. On the page "Confirm that you want your account deleted", select **Confirm deletion**. The page changes to **Deletion confirmed**.
5. Open the second email, "Your Brilliant Wear account will be deleted". It gives the exact time of deletion in UTC and a link to cancel.
6. Wait. The deletion starts 24 hours after step 4. The system checks for due deletions every 10 minutes. When it finishes, you get a third email, "Your Brilliant Wear account has been deleted".

### Cancel a deletion request

- In **Privacy & data**, select **Cancel deletion**. It shows while a request is open. Cancelling works until 24 hours after you confirmed.
- Or open the cancel link in either of the first two emails, and select **Cancel deletion** on the page.

The page then says **Deletion cancelled**: "Your account stays as it is."

### Turn on the California opt-out

1. In **Privacy & data**, find **CCPA: do not sell or share** with the note "California privacy opt-out for personal information."
2. Switch it on. Switch it off the same way. The choice is saved on your account.

If your browser sends the Global Privacy Control signal and you are signed in to the portal, the note adds "Your browser sends the Global Privacy Control signal — this opt-out is applied automatically." The portal turns the switch on for you once per browser. If you switch it off afterwards, the portal does not turn it on again in that browser.

## Result

**After a download:** you hold a file with your account data. Your account and recordings are unchanged.

**After a confirmed deletion runs:**

- Your recordings are deleted, with their sensor data, videos and files.
- Your devices are released, so another person can register them.
- Your sign-in details, your two-step sign-in settings, and the data each BrilliantWear app kept for you are deleted or anonymized.
- Every sign-in of yours on a session or an app stops working as the deletion starts.
- You leave the organizations you belong to. A personal workspace is closed. If you were the only owner of a team, the longest-standing admin, or else the longest-standing member, becomes its owner.

**What is kept**, as the completion email says: a minimal record that the account existed and was deleted, and the security log of account activity. Records a team or organization you belonged to keeps about its own work stay with it. Anonymized data that was shared in datasets before your request cannot be recalled. Once the deletion has run, it cannot be undone.

While you wait, **Delete my account** shows one of two notes: "Check your email for a link to confirm the deletion. Nothing is deleted until you do. The link works until" a date and time, or "Your account and its data will be deleted on" a date and time, "You can cancel until then."

## If it does not work

- **No confirmation email.** Check your spam folder. Select **Request deletion** again: a second request before you confirm replaces the first link. The portal accepts up to 5 requests per hour. If it says "We couldn't send the confirmation email", try again in a few minutes.
- **"This link has expired."** The confirm link works for 24 hours. Sign in and request again from **Settings**.
- **"The deletion is already starting and can no longer be cancelled."** The 24 hours have passed. The deletion cannot be stopped.
- **"This link isn't valid. It may have been used already."** Each link works once. Start again from **Settings** if you still want it.
- **"This account has no email address to confirm a deletion by."** An account made with a phone number and no email address cannot confirm by email. The portal asks you to contact privacy@brilliantwear.com.
- **The download does nothing.** Check that your browser allows downloads from the portal, then select **Download** again.

## Related

- [Export recordings](../guides/portal/export-recordings.md)
- [Control who can see your data](control-who-can-see-your-data.md)
- [What the devices measure](what-the-devices-measure.md)
- [Create an account](../guides/portal/create-an-account.md)
