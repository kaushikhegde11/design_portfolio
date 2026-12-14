# Find the Tempo: case study draft v3 (8-part structure)

Draft, 13 December 2026. Style: STE-flavored. Nothing here is on the site yet.

Every fact comes from the live case study, the v2 slides or your answers. Numbers marked **(estimate)** are your own estimates, not measurements.

---

## 01 Hook

Users had to type every song title into their music app to listen to a shared list.

---

## 02 Context

- **Role:** Solo. I did the research, the UX/UI design and the front-end build.
- **Team:** No team. I made every product, design and code decision.
- **Timeline:** I built the app in July 2026. I made the wireframes, the hi-fi screens and the prototype in December 2026.
- **Tools:** Figma, Next.js, TypeScript, Tailwind, shadcn/ui, Vertex AI OCR, Netlify and GA4.
- **Status:** The app is live on Netlify.

---

## 03 Problem

Song recommendations often arrive as screenshots. A screenshot shows the titles, but a music app cannot open it. The user must find each song by hand.

- **Time per song:** about 30 seconds to type a title, search and pick the correct result **(estimate)**.
- **Time per list:** a list of 20 songs takes about 10 minutes **(estimate, 20 × 30 seconds)**.
- **Services:** the songs can be on any of 7 services. These are Apple Music, Spotify, YouTube Music, Beatport, SoundCloud, Discogs and Bandcamp.
- **Result:** most shared songs never get played.

---

## 04 Insight

The user does not need a converted playlist. The user needs to find each song.

A search link for each song, on the service that the user picks, does this job. It needs no streaming API, no partner deal and no account. This insight cut the cost of the product to almost zero.

---

## 05 Exploration

**Option 1, not chosen: full playlist conversion through streaming APIs.** This is the experience that people want. But the API cost was too high for demand that nobody had confirmed. Beatport gives API access to partners only, and Bandcamp has no API.

**Option 2, chosen: one search link per song, per service.** The user lands on the search page of the service, not on the exact track. In return, the cost is almost zero, there are no API terms, and the app shipped in days.

**Version 1 was black and white.** It had no header and no footer. I made the core work first, because a product that does not work proves nothing.

**I mapped the user flow from the code, not from memory.** The map showed three risks:

1. One file that is not valid rejects the whole batch.
2. One failed request loses every screenshot in the batch.
3. A refresh or a closed tab loses the results list.

---

## 06 Decision

Each decision had a cost. I chose the cost and I own it.

| Decision | What I gave up | Why |
|---|---|---|
| A search link, not an exact track link | The user does one more tap on the service | It costs almost nothing and needs no API |
| Upload first, then choose the services | The service picker comes second | Finding the songs is the primary goal. The app choice comes second. |
| 3 of 7 services on by default | DJ services start off | Most listeners need only Apple Music, Spotify and YouTube Music. The DJ services stay one tap away. |
| A "not found" row, never a guessed match | Some rows stay empty | A wrong link that looks correct costs more trust than an honest "not found" |
| Keep the list in memory only | A refresh loses the list | No accounts and no database. A confirm dialog appears before "Upload more" replaces the list. |

---

## 07 Solution

The flow has five steps:

1. **Home:** one clear action, "Upload".
2. **Upload:** the user drops one or more screenshots. Each file must be PNG, JPEG or WebP, up to 10 MB.
3. **Choose services:** the user picks from 7 services. Three are on by default.
4. **Scan:** a VU-meter loader reads the screenshots one at a time. Visible progress that fits the music theme makes the wait feel shorter.
5. **Results:** one link per song. The user can switch services without a new scan. The user can also edit or delete a row, and copy or share the list.

**Visual design:** the look comes from music hardware. The orange palette and the key-style buttons come from Teenage Engineering mixers. DJ hardware uses bright, high-contrast controls that people can find in a dark room.

**Edge cases:** I designed the 404 page, the error screens, the empty results state and the "no songs detected" state. I also designed the About, FAQ, Privacy and Terms pages. Visitors land on these pages too.

---

## 08 Impact

**Metrics:**

- 8 of 9 tracks in a real screenshot matched on the first scan.
- About 30 seconds saved per song **(estimate)**.
- With one link per song, users tend to share more music with their friends. **(your claim, no data yet)**
- GA4 tracks repeat uploads and link clicks per upload.

**Learnings:**

- **What worked:** I cut the scope to the free core. The product exists and people can test it now.
- **What I would change:** I would find a larger user base for surveys and interviews.
- **What is next:** I wrote two surveys, one for DJs and one for everyday listeners. The surveys will decide the next step: a link collector for listeners, or a crate-building tool for DJs.

---

## Open items for you

1. **Hook:** it uses the home page title. Change it if you want a different line.
2. **Problem numbers:** both time figures come from your 30-second estimate. A short timed test would make them stronger. For example, time yourself on a 10-song list by hand and with the app.
3. **Sharing claim:** it has no data. You can remove it, or add a GA4 figure when you have one.
