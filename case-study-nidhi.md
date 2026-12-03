# Cutting a 3-hour password wait out of checking your PF balance

Nidhi · Unofficial EPFO redesign · Web prototype · Solo · 2026 · [Open the prototype](https://nidhi-epfo-portal.kaey-codes.chatgpt.site/#login)

To check my provident fund balance on EPFO, I sign in twice, on two different websites. If I forget my password, the passbook site can take up to 3 hours to accept the new one. Nidhi is my redesign: one sign-in, and the balance on the first screen.

## The problem

EPFO keeps your account on two websites. The member portal has your profile, KYC and claims. The passbook, where your balance lives, opens on a separate site with its own sign-in.

When I remember my password, checking my balance takes 5 to 7 minutes. When I forget it, the reset takes about 15 minutes, and then the passbook site can take up to 3 hours to accept the new password, because it is a different website. I have lost count of my failed sign-ins.

- 2: Sign-ins to see my balance
- 3 hrs: For a new password to work on the passbook site
- 15 min: My last password reset
- 20: Links across 5 menus after sign-in

From my own account, in December 2026.

## Before and after

**Before:** EPFO shows two notice banners and a profile card after you sign in. The balance isn't on the page. To see it, you open View, pick Passbook, and sign in again on another site.

**After:** Nidhi shows the total balance on the first screen, with the monthly credit and your current employer next to it. The passbook is one tap away, under the same sign-in.

Image: EPFO, my real account. UAN and birth date blacked out.

Image: Nidhi, demo member with made-up data.

## Signing in

**Before:** UAN, password and a captcha, next to four notices and seven service tiles. Nothing on the page says the passbook needs a second sign-in.

**After:** One sign-in covers passbook, claims and profile. A wrong password tells you it doesn't match this UAN, and points to caps lock or a reset.

Image: EPFO sign-in.

Image: Nidhi sign-in, after a wrong password.

## Resetting the password

**Before:** The OTP form asks for a new password, but doesn't list the rules. They sit behind a small help icon next to the field.

**After:** The rules sit under the field before you type: 8 to 12 characters, upper and lower case letters, a number and a symbol.

Image: EPFO reset. Last four digits of my phone number blacked out.

Image: Nidhi reset.

## Finding the passbook

**Before:** Five menus hold 20 links. Passbook sits under View, with an icon that sends you to the other website. Claims hide under Online Services, next to an older copy of Track claim status.

**After:** The passbook is on the same site. Filter by employer, financial year, month and type, see totals per employer and per year, and download a year's statement as a PDF.

Image: EPFO menus, all five opened.

Image: Nidhi passbook.

## Dropped design decisions

I tried three directions before the one I built.

### A chat-first portal

The whole portal as a conversation: ask "what's my balance?" and get an answer.

**What it fixed:** No menus to learn.

**Why it was dropped:** People check passbook rows against their payslips, month by month. A chat thread is a poor place to scan a table.

**What I kept:** The assistant, as a button in the corner.

### OTP-only sign-in, no password

Sign in with a one-time code sent to your phone.

**What it fixed:** No password to forget, so no 15-minute reset and no 3-hour wait.

**Why it was dropped:** The code goes to the mobile number linked to Aadhaar. Anyone who changed their number would be locked out.

**What I kept:** The password, with its rules shown before you type and errors that say what to fix.

### One dashboard with every service

All 20+ EPFO services as tiles on one home screen.

**What it fixed:** Nothing hides in a menu.

**Why it was dropped:** 20+ tiles on one screen is the same runaround with nicer cards.

**What I kept:** A home screen with three jobs: passbook, claims and profile.

Nidhi is an unofficial prototype. It is not connected to EPFO, and every member and amount in it is made up.

[Visual case study](case-study-nidhi.html) · [Projects](projects.md)
