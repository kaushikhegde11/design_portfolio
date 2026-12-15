# Nidhi: case study draft (8-part structure)

Draft, 15 December 2026. Nothing here is on the site yet. The Figma deck follows this copy.

Every fact comes from the live Nidhi case study (case-study-nidhi.md), projects.md, or the green "decisions" stickies on the Nidhi FigJam flow (https://www.figma.com/board/Imd0mYjyonRE4tn6vvQuA2). Lines marked **(Check)** are my wording, not yours yet: correct them or cross them out.

As with Tempo v3, the slides use plain titles. The 8 parts sit underneath:

| Part | Slide |
|---|---|
| 01 Hook + 02 Context | S01 Case study: Nidhi |
| 03 Problem | S02 The problem |
| 04 Insight + 05 Exploration | S03 Options |
| 06 Decision | S04 Decisions |
| 07 Solution | S05–S08 Before and after (home, sign-in, reset, passbook) |
| 08 Impact | S09 What's next |

---

## 01 Hook

Checking my PF balance took two sign-ins on two websites, and a new password could take 3 hours to work.

## 02 Context

- **Role:** Solo. Research, UX/UI design and the prototype build.
- **Timeline:** 2 days, at the OpenAI hackathon, 2026. **(Check: add the month)**
- **Tools:** Figma, Codex.
- **Status:** Live prototype. Unofficial: not connected to EPFO, and every member and amount in it is made up.

## 03 Problem

EPFO keeps your account on two websites. The member portal has your profile, KYC and claims. The passbook, where your balance lives, opens on a separate site with its own sign-in.

- **2** sign-ins to see my balance
- **3 hrs** for a new password to work on the passbook site
- **15 min** for my last password reset
- **20** links across 5 menus after sign-in

Checking my balance takes 5 to 7 minutes when I remember my password. From my own account, December 2026.

## 04 Insight

The 3-hour wait is not a password problem. It is a two-website problem. Put the passbook under the same sign-in, and the wait goes away. **(Check: my framing of your "because it is a different website")**

## 05 Exploration

I tried three directions before the one I built.

1. **Chat-first portal, dropped.** Fixed: no menus to learn. Dropped: people check passbook rows against payslips, month by month, and a chat thread is a poor place to scan a table. Kept: the assistant, as a corner button.
2. **OTP-only sign-in, dropped.** Fixed: no password to forget. Dropped: the code goes to the Aadhaar-linked mobile, so anyone who changed their number is locked out. Kept: the password, with its rules shown before you type.
3. **One dashboard with every service, dropped.** Fixed: nothing hides in a menu. Dropped: 20+ tiles on one screen is the same runaround with nicer cards. Kept: a home with three jobs.
4. **Chosen: one sign-in, balance first.** Passbook, claims and profile under one account. The balance is on the first screen.

## 06 Decision

| Decision | What I gave up | Why |
|---|---|---|
| 01 One sign-in for passbook, claims and profile | A real build needs EPFO to join the two sites. The prototype assumes it. | The 3-hour wait comes from the second website, not the password. |
| 02 Balance on the first screen, with monthly credit and current employer | Notices and the 7 service tiles leave the home screen | The balance is why I sign in. On EPFO it is a menu and a second sign-in away. |
| 03 Home has three jobs: passbook, claims, profile | 20+ services one tap away | 20+ tiles is the same runaround with nicer cards. |
| 04 Keep the password, show its rules before typing | OTP-only sign-in | OTP goes to the Aadhaar-linked mobile. A changed number would lock people out. |
| 05 Errors say what to fix, and the UAN stays filled | A short, generic error **(Check)** | I have lost count of my failed sign-ins. The message names the cause and the way out. |
| 06 Passbook filters, totals and a PDF per year | A simpler list **(Check)** | People check rows against payslips, month by month. |
| 07 Assistant as a corner button | A chat-first portal | A chat thread is a poor place to scan a table. |

**Not on the slides yet (from your FigJam green stickies, no WHY written down):** land signed in after a reset, with "Sign out of all devices" behind a Yes/No confirm; a changed mobile goes to a help page (not researched yet); the passbook opens on the latest employer's latest data; filters reset on sign out or tab close; claims are a separate flow. Give me a WHY for any you want added.

## 07 Solution (before and after)

Each pair: EPFO on the left (my real account, personal details blacked out), Nidhi on the right (demo member, made-up data).

1. **Home.** Before: two notice banners and a profile card. No balance. To see it, open View, pick Passbook and sign in again on another site. After: total balance on the first screen, with the monthly credit and the current employer. The passbook is one tap away, same sign-in.
2. **Signing in.** Before: UAN, password and captcha, next to four notices and seven service tiles. Nothing says the passbook needs a second sign-in. After: one sign-in covers passbook, claims and profile. A wrong password says it doesn't match this UAN, and points to caps lock or a reset.
3. **Resetting the password.** Before: the rules hide behind a small help icon next to the field. After: the rules sit under the field before you type: 8 to 12 characters, upper and lower case, a number and a symbol.
4. **Finding the passbook.** Intro: the passbook moves onto the same site, and five menus become two.
   - Menus, before: five menus hold 20 links. Passbook sits under View and opens another website. Claims hide under Online Services.
   - Menus, after: two menus hold 13 links, and each link says what it does. Passbook dashboard (highlighted) sits under Online services, on the same site.
     - Online services (6): Scheme certificate surrender, Passbook dashboard, Claim forms: 31, 19 & 10C, Transfer account, Track tickets and claims, Claim Form 10-D.
     - Account menu (7): Profile details, UAN card, KYC details, Contact details, E-nomination, Mark exit, Change password.
     - Read from the live prototype on 15 Dec 2026 (demo member Riya Agarwal) and rebuilt in Figma as editable layers, not a screenshot.
   - Passbook, after (own row, full width): filter by employer, financial year, month and type. See totals per employer and per year, and download a year as a PDF.

## 08 Impact

**Results, as change against EPFO.** These come from the prototype, not from users. Nidhi is not live on EPFO, so nothing is measured.

- **50% fewer sign-ins.** Was 2: one on the portal, one on the passbook site. Now 1.
- **100% less password wait.** Was up to 3 hours before a new password worked on the passbook site. Now it works at once.
- **100% fewer steps to the balance.** Was 3 steps: open View, pick Passbook, sign in again. Now the balance is on the first screen.
- **60% fewer menus.** Was 5 menus with 20 links. Now 2 menus with 13 links, and each link says what it does.

**What worked (Check):** starting from my own account. Every number came from a real sign-in, not a guess.

**What I would change (Check):** test it with other EPFO members, not only me.

**Next:** answer the open questions on the flow board: captcha or rate limiting; how many wrong tries before lockout; OTP expiry and resend limit; label the balance date; what happens when the PDF download fails.

---

## Open items for you

1. Timeline month for the hackathon.
2. The **(Check)** lines in Insight, Decisions 05–06 and the learnings.
3. Whether to add the FigJam flow as a slide. It still has unanswered pink questions, so I left it out.
