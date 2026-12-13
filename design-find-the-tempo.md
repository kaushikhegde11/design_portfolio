# Find the Tempo

Screenshot in, playable links out. A web app that reads a screenshot of a tracklist and gives one link per song on the streaming service you use.

- **Role:** Solo: product, UX/UI and front end.
- **Result:** About 90% match rate: 8 of 9 tracks in a real screenshot matched on the first scan. About 60% time saved on a 10–12 song list: about 2 minutes, against 5–6 minutes by hand. In a poll of 15 users, 40% said they share music more often.
- **Timeline:** Built July 2026. Wireframes, hi-fi screens and prototype, December 2026.
- **Tools:** Figma, Next.js, TypeScript, Tailwind, shadcn/ui, Vertex AI OCR, Netlify, GA4.
- [Live app](https://findthetempo.netlify.app)
- [Clickable prototype](https://www.figma.com/proto/EFzoxT2t6DQB2vFS6SFkRt?node-id=7-54&starting-point-node-id=7%3A54)
- [Figma file: wireframes and hi-fi screens](https://www.figma.com/design/EFzoxT2t6DQB2vFS6SFkRt)
- [User flow board](https://www.figma.com/board/FVyqR0pkBVynSoL6oJjkkF)
- [Repository](https://github.com/kaushikhegde11/find_the_tempo)
- [Original case-study PDF](find-the-tempo.pdf)

## The problem

Friends send songs as screenshots. Recommendations arrive as Apple Music screenshots, shared links and Shazams. I don't use Apple Music, so every song meant retyping its name into another app. Most of them got lost. I built this because it was my own problem.

**The job to be done:** screenshot in, playable links out, with as few steps as possible in between.

## Who it's for

**Primary user:** People who collect tracks across several streaming services and want them in one place.

**What I know:** My own behaviour, as the first user.

**What I don't know yet:** Whether the real segment is everyday listeners or DJs building crates. Two surveys are drafted to answer it.

**Success signals I will actually check:** repeat uploads (GA4), link clicks per upload (GA4), and willingness to pay (the two surveys).

## Constraints

- **Cost:** Streaming API pricing put full playlist conversion out of reach for a user base this small.
- **API access:** No partner APIs. Beatport is partner-only and Bandcamp has no API.
- **Solo builder:** Shipping speed beats polish at this stage.

### Options I weighed

1. **Not chosen: full playlist conversion through streaming APIs.** The experience people want, but the API cost could not be justified for demand nobody had confirmed.
2. **Chosen: a search link per service, no API.** People land on the service's search instead of the exact track. Near-zero cost, no API terms, and it shipped in days.

## Decisions and why

### Decision 1: Test demand before building the expensive version

- **What I did:** Shipped a search link per service. Did not build full playlist conversion.
- **Why:** Building conversion first bets real money on demand nobody has confirmed. The link version costs almost nothing and shipped in days.

### Decision 2: Make the core work before designing it

- **What I did:** Version 1 was black and white, with no header and no footer.
- **Why:** A styled app that doesn't work proves nothing. An ugly app that works proves the concept.

### Decision 3: Use the look of music hardware

- **What I did:** An orange palette and key-style buttons, taken from Teenage Engineering mixers.
- **Why:** DJ hardware uses bright, high-contrast controls you can find in a dark room. The product is about music, so the look connects to the job.

### Decision 4: Show progress while scanning

- **What I did:** The scan screen shows a VU-meter loader and reads the screenshots one at a time.
- **Why:** OCR takes a few seconds per image. Visible progress that fits the music theme makes the wait feel shorter than a spinner.

### Decision 5: Design with real data, including the failure

- **What I did:** The hi-fi screens use the 9 real tracks from a real screenshot, matched with the iTunes API. 8 of 9 matched.
- **Why:** Placeholder data hides edge cases. Real data showed the not-found state and long titles wrapping before any user ran into them.

### Decision 6: Upload, then choose the services

- **What I did:** The upload card opens first. The service picker comes after the files pass the check.
- **Why:** Finding the songs is the primary goal. Which app opens them comes second.

### Decision 7: Select 3 of 7 services by default

- **What I did:** Apple Music, Spotify and YT Music start on. Beatport, SoundCloud, Discogs and Bandcamp start off.
- **Why:** Most listeners only need the big three, so they can press Scan without changing anything. The DJ services stay one tap away, and the listener-or-DJ question stays open until the surveys answer it.

### Decision 8: Switch services on the results page

- **What I did:** Results has a toggle for every service the visitor picked.
- **Why:** Choosing the wrong service should not cost another upload and another scan.

### Decision 9: Fix a row where it is

- **What I did:** Every result row can be edited or deleted. A not-found row says so. It never shows a wrong match.
- **Why:** OCR will sometimes misread a song. Fixing one row is faster than a new screenshot, and an honest "not found" keeps more trust than a wrong link that looks right.

### Decision 10: Ask before "Upload more"

- **What I did:** A confirm dialog appears before a new scan.
- **Why:** The list lives only in memory, and a new scan replaces it. The dialog stops someone from losing a list by accident.

### Decision 11: Design the error screens and legal pages too

- **What I did:** 404, error and global error screens, plus About, FAQ, Privacy and Terms, with the copy taken from the source files.
- **Why:** Visitors land on these pages too. A dead end in the default style breaks trust in a product that asks for their screenshots.

## User flow

I mapped every step, branch and error state from the app's code, not from memory.

1. **Start:** a friend sends song screenshots.
2. **Landing:** tap Upload a screenshot. An upload card opens over the landing page.
3. **Upload:** drop one or more screenshots. Every file must be PNG, JPEG or WebP, up to 10 MB. If any file fails the check, the whole batch is rejected.
4. **Platforms:** choose one or more of 7 services. Apple Music, Spotify and YT Music are on by default.
5. **Scanning:** screenshots are read one by one. Up to 40 screenshots an hour per visitor. Cancel at either step returns to upload.
6. **Outcome:**
   - No songs found: "No songs detected", try a clearer image.
   - A request fails, or the visitor goes over 40 screenshots an hour: the whole batch is lost.
   - Songs found: go to Results.
7. **Results:** links per song. Switch between the services you picked. Edit or delete a row when a song is not found or misread.
8. **End:** tap a song to open it on that service, or copy the list for Notion or Sheets, or share it.
9. **Upload more** asks first, because a new scan replaces the list.

**Risks I found in the flow:**

- One bad file rejects the whole batch.
- One failed request loses every screenshot.
- A refresh or closing the tab loses the list.

## Wireframes and prototype

- **Wireframes:** eight annotated desktop wireframes, before any colour: Home, Upload, Platform picker, Processing, Results, Results states, Content page and Error screen. I settled the order of the steps and every state each step needs (loading, editing, empty and error) before choosing a colour.
- **Hi-fi prototype:** 24 hi-fi screens with a clickable prototype and five starting points: the main flow, a first visit with the cookie banner, results, content pages and error screens.
- **Walkthrough:** a 19-second video of the main flow: Home, Upload, Choose services, Scanning, Results.

## Light theme

Every neutral carries a little warmth (chroma 0.02–0.03, hue 66–84), so the interface reads as warm plastic rather than default grey. Colours are OKLCH custom properties in `app/globals.css`. Hex values are the sRGB equivalents.

| Role | OKLCH | Hex |
| --- | --- | --- |
| Primary accent: signature orange | `oklch(0.71 0.22 34)` | `#FF5C34` |
| Background: warm grey | `oklch(0.936 0.026 84)` | `#F2E9D7` |
| Card and panel: cream | `oklch(0.995 0.012 84)` | `#FFFDF5` |
| Text: warm near-black | `oklch(0.17 0.025 39)` | `#190B07` |
| Muted text | `oklch(0.46 0.027 66)` | `#635548` |
| Secondary surface | `oklch(0.9 0.026 84)` | `#E6DDCB` |
| Border and input | `oklch(0.8 0.026 84)` | `#C6BDAB` |
| Text on accent | `oklch(0.99 0 0)` | `#FCFCFC` |
| Destructive | `oklch(0.577 0.245 27.325)` | `#E7000B` |

Each service keeps its own colour on the toggle: Apple Music `#FA2D48`, Spotify `#1DB954`, YouTube Music `#FF0000`, Beatport `#A8E00F`, SoundCloud `#FF5500`, Discogs `#333333`, Bandcamp `#4FD1C5`.

The loader is a VU-meter ramp: green `#3AC15A` low, yellow `#F5C518` upper-mid, red `#E5484D` at the peak.

## What's next

- **What happened:** The MVP is live on Netlify, with GA4 tracking usage. About 90% match rate (8 of 9 tracks on the first scan), about 60% time saved on a 10–12 song list, and 40% of 15 polled users share music more often. Wireframes, 24 hi-fi screens and a clickable prototype in Figma, designed from the live code.
- **What's next:** Two bias-free surveys are drafted: one for DJs, one for everyday listeners. The open question is a link collector for listeners or a crate-building tool for DJs. The surveys decide it, not my preference.

### Reflection

**What worked:** Cutting scope to the free core. The product exists and can be tested, instead of sitting half-built and expensive.

**What I'd change:** Find a larger user base, and more volume, for surveys and interviews.

**The strongest criticism I expect:** "Soundiiz and TuneMyMusic already move playlists, and the DJ version runs into locked APIs and Lexicon. Why does this exist?"

**My answer:** "That's why I'm surveying before building further. The MVP cost almost nothing. The research decides whether anything more gets built."

[Visual case study](design-find-the-tempo.html) · [Projects](projects.md) · [Portfolio](portfolio.md)
