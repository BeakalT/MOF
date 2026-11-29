Ministry of Finance website + admin: local copy
=============================================

START
1. Open Terminal and run:   cd ~/Downloads/mof/mof-admin && bash run.sh
   The first start installs, saves the website's images, loads the Ministry's content
   and builds. It takes several minutes. Later starts take seconds.
2. Website:  http://localhost:3200
   Admin:    http://localhost:3200/admin
Stop with Ctrl+C. Port 3200 is the same port the design preview used: stop that one first.
The guide for administrators is HANDBOOK.md.

DEMO ACCOUNTS (this computer only, not real accounts)
  Super Admin  admin@mof-demo.test       Mosaic-Juniper-Amber-22x
  Publisher 1  publisher@mof-demo.test   Amber-Mosaic-Meadow-96m
  Publisher 2  publisher2@mof-demo.test  Granite-Cedar-Tundra-37k
  Editor       editor@mof-demo.test      Juniper-Meadow-Tundra-55m
  SEO Manager  seo@mof-demo.test         Juniper-Falcon-River-98m
  Auditor      auditor@mof-demo.test     Summit-Tundra-Granite-41k

FIRST SIGN-IN: each account asks you to set up two-factor. Scan the QR code with an
authenticator app (Google Authenticator, Microsoft Authenticator, Authy) and enter the
6-digit code. To try several roles at once, use a private window per role.

WHAT IS IN IT
- The public website: the Figma design, page for page (same markup, same styles),
  now served by Next.js and reading its content from the admin.
- Pages (134), News (477 stories), Videos, Media: all content from www.mofed.gov.et.
- Two-step approval: an Editor submits, a different Publisher approves and publishes.
- Preview of any draft in the real design before it goes live.
- Roles, two-factor sign-in, recovery codes, lockout, audit log, visit statistics,
  scheduled publishing, trash, maintenance mode.

THINGS TO TRY
1. As Editor: News > Create New, write a story, choose "Ready for review", Save Draft.
2. As Publisher 1: open it, press Preview, then Publish. It appears on the home page.
3. Change a page: Pages > Budget > Documents > add a document. Save Draft, Preview.
4. Try publishing your own change as a Publisher: it is refused. Publisher 2 can.

START AGAIN FROM SCRATCH:  bash reset.sh   (content re-imported, demo accounts reset)
