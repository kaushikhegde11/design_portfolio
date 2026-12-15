# Nidhi

Checking my PF balance took two sign-in on two websites.

Nidhi is my unofficial redesign of the EPFO member portal: one sign-in, and the balance on the first screen and a new password could take 3 hours to work.

- **Role:** Solo.
- **Timeline:** 3 days, at the OpenAI hackathon, 2026.
- **Tools:** Figma, Codex.
- **Status:** Live prototype. Not connected to EPFO: every member and amount in it is made up.
- [Open the prototype](https://nidhi-epfo-portal.kaey-codes.chatgpt.site/#login)

## The problem

EPFO keeps your account on two websites. The member portal has your profile, KYC and claims. The passbook, where your balance lives, opens on a separate site with its own sign-in.

- **2 sign-ins** to see my balance: one on the portal, one on the passbook site.
- **3 hrs** for a new password to work on the passbook site.
- **15 min** for my last password reset.
- **20 links across 5 menus** after sign-in. The balance is not one of them.

When I remember my password, checking my balance takes 5 to 7 minutes. From my own account, in December 2026.

## Options

**The 3-hour wait is a two-website problem.** Put the passbook under the same sign-in as the portal.

I tried three directions before the one I built.

### Option 1, dropped: chat-first portal

- **What it fixed:** no menus to learn. Ask "what's my balance?" and get an answer.
- **Why I dropped it:** people check passbook rows against payslips, month by month. A chat thread is a poor place to scan a table.
- **What I kept:** the assistant, as a button in the corner.

### Option 2, dropped: OTP sign-in

- **What it fixed:** no password to forget, so no 15-minute reset and no 3-hour wait.
- **Why I dropped it:** the code goes to the Aadhaar-linked mobile. Anyone who changed their number would be locked out.
- **What I kept:** the password, with its rules shown before you type.

### Option 3, dropped: one dashboard, every service

- **What it fixed:** all 20+ services as tiles. Nothing hides in a menu.
- **Why I dropped it:** 20+ tiles on one screen is the same runaround with nicer cards.
- **What I kept:** a home screen with three jobs: passbook, claims and profile.

### Option 4, chosen: one sign-in, balance first

Passbook, claims and profile under one account. The balance is on the first screen, with the monthly credit and the current employer.

## Decisions

Each decision names what it cost me, and why I paid it.

| Decision | Why |
|---|---|
| One sign-in for passbook, claims and profile | The 3-hour wait comes from the second website, not from the password. |
| Balance on the first screen, with the monthly credit and current employer | The balance is why users sign in. On EPFO it is a menu and a second sign-in away. |
| Home has three jobs: passbook, claims, profile | 20+ tiles is the same runaround with nicer cards. |
| Keep the password, and show its rules before you type | The code goes to the Aadhaar-linked mobile. A changed number would lock people out. |
| Errors say what to fix, and the UAN stays filled | I have lost count of my failed sign-ins. The message names the cause and the way out. |
| Passbook filters, totals and a PDF per year | People check passbook rows against payslips, month by month. |
| The assistant is a corner button | A chat thread is a poor place to scan a table. |

## Before and after: home

After sign-in, EPFO never shows the balance.

- **Before (EPFO):** two notice banners and a profile card. No balance. To see it, open View, pick Passbook, and sign in again on another site.
- **After (Nidhi):** the total balance on the first screen, with the monthly credit and the current employer. The passbook is one tap away, under the same sign-in.

EPFO: my real account, UAN and birth date blacked out. Nidhi: a demo member with made-up data.

## Before and after: sign-in

One sign-in now covers everything, and a wrong password says what to fix.

- **Before (EPFO):** UAN, password and a captcha, next to four notices and seven service tiles. Nothing says the passbook needs a second sign-in.
- **After (Nidhi):** one sign-in covers passbook, claims and profile. A wrong password says it doesn't match this UAN, and points to caps lock or a reset.

## Before and after: password reset

The password rules move from a help icon to the field itself.

- **Before (EPFO):** the OTP form asks for a new password, but the rules sit behind a small help icon next to the field.
- **After (Nidhi):** the rules sit under the field before you type: 8 to 12 characters, upper and lower case letters, a number and a symbol.

EPFO: my real account, last four digits of my phone number blacked out.

## Before and after: passbook

The passbook moves onto the same site, and five menus become two.

- **Before (EPFO):** five menus hold 20 links. Passbook sits under View and opens another website. Claims hide under Online Services.
- **After (Nidhi):** two menus hold 13 links, and each link says what it does. Passbook dashboard sits under Online services, on the same site.
  - **Online services:** Scheme certificate surrender, Passbook dashboard, Claim forms: 31, 19 & 10C, Transfer account, Track tickets and claims, Claim Form 10-D.
  - **Account menu:** Profile details, UAN card, KYC details, Contact details, E-nomination, Mark exit, Change password.
- **After (Nidhi passbook):** filter by employer, financial year, month and type. See totals per employer and per year, and download a year as a PDF.

Nidhi's menus are rebuilt from the live prototype. The passbook is a screenshot with made-up data.

## What's next

**Results**, as change against EPFO, by design in the prototype. Not measured with users: Nidhi is not connected to EPFO.

- **50% fewer sign-ins.** Was 2: one on the portal, one on the passbook site. Now 1.
- **100% less password wait.** Was up to 3 hours before a new password worked on the passbook site. Now it works at once.
- **100% fewer steps to the balance.** Was 3 steps: open View, pick Passbook, sign in again. Now the balance is on the first screen.
- **60% fewer menus.** Was 5 menus with 20 links. Now 2 menus with 13 links, and each link says what it does.

**What worked:** starting from my own account. Every number came from a real sign-in, not a guess.

**What I would change:** test it with other EPFO members, not only with me.

**Next:** answer the open questions on the flow: captcha or rate limiting, how many wrong tries before a lockout, the OTP expiry and resend limit, a date on the balance, and what happens when the PDF download fails.

Nidhi is an unofficial prototype. It is not connected to EPFO, and every member and amount in it is made up.

[Visual case study](case-study-nidhi.html) · [Projects](projects.md)
