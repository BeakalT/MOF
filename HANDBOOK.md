# MoF website administration handbook

For Super Admins, Publishers, Editors, SEO Managers and Auditors. Written in plain words.

## 1. Who can do what

| Role | Can do |
|---|---|
| Super Admin | Everything: users, settings, trash emptying, activity log, exports |
| Publisher | Review and publish, request changes, schedule, move to trash, site settings |
| Editor | Write and edit drafts, upload files, submit for review. Cannot publish |
| SEO Manager | Edit search and sharing settings on pages and news, redirects |
| Auditor | Read-only: activity log, exports, dashboard |

**Many people can hold the Publisher role.** The two-person rule needs at least two Publishers (or one Publisher and one Super Admin) so someone else can always approve your work.

## 2. Signing in

1. Open `/admin`. Enter your email and password.
2. First time only: scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator, Authy) and enter the 6-digit code.
3. **Right after that, create your recovery codes**: open your own account page (your name, top right), enter your password under "Recovery codes" and press **Create recovery codes**. Save the ten codes in your password manager or print them and lock them away. They are shown once. Each works once.
4. Every sign-in asks for the code. Sessions end after 2 hours.
5. Five wrong passwords lock the account for 15 minutes. A Super Admin can unlock it.
6. Passwords: at least 12 characters, upper and lower case, a number and a symbol, nothing guessable (no "ethiopia", "mof", names, repeats).
7. **Lost, replaced or forgotten phone:** go to `/account-recovery` (also linked on the sign-in page), enter your email, password and one recovery code. Your old authenticator is removed and every session ends. Sign in with your password and scan the new QR code. Then create a fresh set of recovery codes. No codes? Ask another Super Admin to use **Reset two-factor** on your account, or the server operator (RUNBOOKS, "Emergency two-factor reset"). Moving to a new phone while the old one still works: move the account inside the authenticator app (Google Authenticator "Transfer accounts", Microsoft Authenticator backup, Authy sync), no reset needed.

## 3. The dashboard

The first screen shows what needs attention for your role: items waiting for review, items sent back with a note, drafts in progress, scheduled publishing, accounts without two-factor, security events, visits, search (SEO) checks and the last backup. Press **Ctrl K** (or **⌘ K** on a Mac) to jump to any screen.

## 4. Writing and publishing (the two-person rule)

Everything that changes what visitors see goes through two people:

1. **Editor** creates or edits the item and chooses **Review: Ready for review**, then **Save draft**. Publishers are emailed.
2. **Publisher** opens it, uses **Preview** to see it exactly as visitors will, then either:
   - **Publish**, or
   - sets **Review: Changes requested**, writes a note, saves. The editor is emailed the note.
3. The person who last changed an item can never be the one who publishes it. The system enforces this. Super Admins publish directly.

Taking something offline (unpublish) or moving it to the trash can be done by one Publisher. **Search settings, redirects and site settings** do not need a second person, but every change is logged.

### Preview
Open a page or news story and press **Preview**. It shows the latest saved draft in the real website design. Only signed-in staff who have entered their code can see it.

### Scheduling
Open the small arrow next to **Publish** and choose **Schedule Publish**. A Publisher other than the last editor must schedule it. If anyone changes the content afterwards, the schedule is cancelled, so nothing unreviewed goes out.

### Trash
In the same arrow menu, **Delete** moves an item to the trash. Open the **Trash** view of a list to **Restore** it. Only a Super Admin can delete permanently.

## 5. Pages

**Website → Pages** lists every page of the website (134 pages carried over from www.mofed.gov.et). The web address keeps the old form, for example `/resources/budget/`, so existing links and search results still work.

Each page has:

- **Text**: headings, paragraphs, bullet lists and tables (type `/` for the menu; a table is one row per line with cells separated by `|`).
- **Documents**: the files listed on the page, newest first. Upload the file, or paste the address of a file hosted elsewhere, and set the format, date and language. A library page also lists the documents of the pages under it.
- **Photos**: photos shown on the page; **Albums** on the photo gallery page.
- **Listings**: entries such as press releases, bids, vacancies and programme news, each with a date, a deadline (bids and vacancies), a summary and a link.
- **Contact**: address, P.O. Box, phone numbers and email addresses for programme contact pages.
- **Available**: untick to show "Nothing published here yet" instead of the content.

To add a page, use **Create New**, give it a title and an address that starts and ends with `/`. Pages appear in the left menu of their section automatically.

The page designs (home page, About, Our structure, Directorates, Minister's message, the Homegrown Economic Reform story) are part of the website itself. Their wording and figures are changed by the technical team.

## 6. News

**Website → News**: the newest story leads the home page and the news page.

- Title, date, category (news, press release, statement, feature, programme news) and a lead photo.
- **Story**: the text. **More photos** and **Attachments** below it.
- The web address is filled in from the title, for example `/blog/ethiopia-signs-agreement/`. Do not change it after publishing, links depend on it.

## 7. Videos

**Website → Videos**: YouTube videos for the Videos page. Paste the video ID (the part after `v=` in the YouTube address).

## 8. Media

**Content → Media**: every uploaded photo and file. Describe each photo (alt text) for blind readers and Google. A file that is still used somewhere cannot be deleted. Uploaded photos lose their GPS and camera data. Uploads are checked: only real images, PDF and office files are accepted.

## 9. Images from the old website

The 1,350 photos carried over from www.mofed.gov.et are saved on this server (`public/img`), so the website never loads pictures from another site. Run `python3 scripts/fetch_images.py` after adding content that still points at an old image address.

## 10. Users

**Administration → Users** (Super Admin only). Accounts are by invitation: create the account with a role; the person receives an email link to set a password, then sets up two-factor at first sign-in. Change a role, unlock an account or **Reset two-factor** from the same screen. Remove an account when someone leaves.

## 11. Search and SEO

- Every page and news story has a **Search** section for its search title, description and sharing image. **Redirects** send an old address to a new one.
- The dashboard lists checks: missing descriptions, titles too long, images without alt text, redirect chains.
- Visitors search the whole site from the search button in the header.

## 12. Activity log

Every login, failed attempt, change, submission, publication and export is recorded and cannot be edited or deleted. Open **Audit log**; use the filters and **Download CSV**. Each download is itself logged.

## 13. Visit statistics

Counted per page per day with no cookies, no IP addresses and no personal data. Visitors who send Do Not Track are not counted.

## 14. Maintenance mode

**Site settings → Maintenance mode**: tick and save. Visitors see a "back soon" page; the admin stays available. Untick to reopen.

## 15. Backups (Super Admin / technical contact)

- Make one: `node scripts/backup.mjs` (database and media, kept 30 days in `backups/`). Run it nightly with cron, and copy `backups/` off the server regularly.
- Restore: stop the site, then `node scripts/restore.mjs backups/mof-YYYY-MM-DD-HH-MM`. The previous database is kept as `.before-restore`.
- On PostgreSQL later: use `pg_dump` plus a copy of the media folder.

## 16. Staging (practice copy)

Run a second copy of the site on another address with its own database and `.env` (`SITE_URL` set to the staging address). Test changes and new accounts there. Never copy production passwords or two-factor secrets to staging.

## 17. Settings the technical contact must set before going live

| Setting | Purpose |
|---|---|
| `PAYLOAD_SECRET` | Long random secret. Never share it |
| `SITE_URL` | Public address, https |
| `DATABASE_URL` | Database location |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Email for invitations, resets and alerts. Without it emails are saved to `outbox/` only |
| `COOKIE_SECURE` | Leave unset (secure) on https. `false` only for local http testing |
| `CLAMAV_HOST`, `CLAMAV_PORT` | Optional virus scanner for uploads |
| Reverse proxy | Must pass the visitor address as `X-Real-IP` so rate limits work |

## 18. Security rules for everyone

1. Never share an account or a code. Each person has their own.
2. Never paste passwords or codes anywhere, including email and chat.
3. Staff email is only for the staff account. Report a lost phone or a suspicious email at once.
4. Leave the admin when you finish; sessions end after 2 hours anyway.
5. Anything unusual in the activity log: tell a Super Admin.

## 19. If something goes wrong

| Problem | What to do |
|---|---|
| "Only a Publisher can publish…" | Save as draft, mark Ready for review |
| "You cannot publish changes you made yourself" | Ask a different Publisher (Super Admins are exempt and publish directly) |
| "File is still used by…" | Replace it where it is used first |
| Locked out | Wait 15 minutes or ask a Super Admin to unlock |
| Lost phone | `/account-recovery` with a recovery code, or Super Admin → Reset two-factor |
| Site shows "back soon" | Maintenance mode is on |
