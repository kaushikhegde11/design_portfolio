# Find the Tempo — case study draft for review

Draft, 8 December 2026. Nothing here is on the site yet.

Each decision shows where its WHY came from:

- **Yours:** you said it, or it is already in the live case study.
- **Check:** I worked it out from the code or the Figma file. Correct it or cross it out.

Left out, as you asked: the audit findings (3 versus 7 services in the copy, the missing /review page). Dark mode is left out too.

---

## Proposed slide order

Every slide is 1440 px wide, with the height set by its content. The slides join with no gaps. A screen can run across the join between two slides.

| # | Slide | What it shows |
|---|---|---|
| 00 | Walkthrough | The looping video. **Done locally.** |
| 01 | Snapshot | Role, timeline, tools, and links: live app, repo, Figma file, prototype, FigJam flow. |
| 02 | The problem | Friends send screenshots of songs on a service I don't use. |
| 03 | Who it's for + goals | The primary user, what I know and don't know, and the success signals. |
| 04 | Constraints + options | API cost, no partner APIs, solo builder. Option 1 against option 2. |
| 05 | Decisions 1–3 | Test before building. Function before looks. Music-hardware look. |
| 06 | User flow | Your FigJam export, with the decisions pinned to the steps. |
| 07 | Wireframes | The 8 desktop wireframes, with arrows. Decisions 4–7 sit beside them. |
| 08 | Hi-fi prototype | Prototype screenshots joined by visible arrows: Home → Upload → Services → Scan → Results. Decisions 8–10. |
| 09 | Results states | Edit, delete, share, upload-more confirm, empty, not-found row. |
| 10 | Errors + content pages | 404, error, global error, About, FAQ, Privacy, Terms. One line each on why it exists. |
| 11 | Light theme | The palette table and the components (keys, LEDs, header, footer). |
| — | *Mobile (reserved, hidden)* | Space kept for the mobile screens. Not shown to visitors. |
| 12 | What's next + reflection | The surveys, what worked, what I'd change, the criticism and your answer. |

---

## Decisions and why

### 1. Test demand before building the expensive version
- **Decision:** Ship search links per service. Do not build full playlist conversion.
- **Why:** Building conversion first puts real money on demand nobody has confirmed. The search-link version costs almost nothing and ships in days. **(Yours)**

### 2. Make the core work before designing it
- **Decision:** Version 1 was black and white, with no header and no footer.
- **Why:** A styled app that doesn't work proves nothing. An ugly app that works proves the concept. **(Yours)**

### 3. Use the look of music hardware
- **Decision:** An orange palette and key-style buttons, taken from Teenage Engineering mixers.
- **Why:** DJ hardware uses bright, high-contrast controls that you can find in a dark room. The product is about music, so the look connects to the job. **(Yours)**

### 4. Upload, then choose the services
- **Decision:** The upload card opens first. The service picker comes after the files pass the check.
- **Why:** Finding the songs is the primary goal. Which app opens them comes second. **(Yours)**

### 5. Select 3 of 7 services by default
- **Decision:** Apple Music, Spotify and YT Music start switched on. Beatport, SoundCloud, Discogs and Bandcamp start off.
- **Why:** Most listeners only need the big three, so the default lets them press Scan without changing anything. The DJ services stay one tap away. This also leaves the everyday listener versus DJ question open until the surveys answer it. **(Yours, confirmed 8 Dec)**

### 6. Switch services on the results page, don't scan again
- **Decision:** Results has a toggle for every service the visitor picked.
- **Why:** Choosing the wrong service should not cost another upload and another scan. **(Yours, confirmed 8 Dec)**

### 7. Fix a row where it is, don't upload again
- **Decision:** Every result row can be edited or deleted. A not-found row says so clearly. It never shows a wrong match.
- **Why:** OCR will sometimes misread a song. Fixing one row is faster than taking a new screenshot. A wrong link that looks right costs more trust than an honest "not found". **(Yours, confirmed 8 Dec)**

### 8. Ask before "Upload more"
- **Decision:** A confirm dialog appears before a new scan.
- **Why:** The list is kept only in memory, and a new scan replaces it. The dialog stops someone from losing a list by accident. **(Yours, confirmed 8 Dec)**

### 9. Show progress while scanning
- **Decision:** The processing screen shows a VU-meter loader and reads the screenshots one at a time.
- **Why:** OCR takes a few seconds per image. Visible progress that matches the music theme makes the wait feel shorter than a spinner. **(Yours, confirmed 8 Dec)**

### 10. Design with real data, including the failure
- **Decision:** The hi-fi screens use the 9 real tracks from your screenshot, matched with the iTunes API. 8 of 9 matched. The one miss drives the not-found row.
- **Why:** Placeholder data hides edge cases. Real data showed the not-found state and the long-title wrapping before any user ran into them. **(Yours, confirmed 8 Dec)**

### 11. Design the error screens and legal pages too
- **Decision:** 404, error and global error screens, plus About, FAQ, Privacy and Terms. The copy is taken from the source files.
- **Why:** Visitors land on these pages too. A dead end in the default style breaks trust in a product that asks for their screenshots. **(Yours, confirmed 8 Dec)**

---

## Answered 8 December 2026

- Decisions 4–11 are confirmed. Decision 4 was rewritten in Kaushik's words.
- The "desktop first, mobile paused" decision is dropped. The mobile slot stays hidden.
- The hourly scan limit is 40.
