# OpenBoard — case study draft for review

Draft, 10 December 2026, updated with your answers. Nothing here is on the site or in Figma yet.

This follows the Find the Tempo case study: the same slide structure, the same theme and the same title hierarchy. I build the Figma slides only after you approve the decisions.

Each decision shows where its WHY came from:

- **Yours:** you said it, or it is written in the OpenBoard repo (`docs/design/DESIGN.md`, `README.md`).
- **Check:** I worked it out from the code or the Figma file. Correct it or cross it out.

---

## Theme and title hierarchy (taken from the Tempo slides)

Source: Figma file "Portfolio — Design System", page "Find the Tempo · case study slides" (34:4), deck "Tempo deck · 1440" (34:12). Light theme only. Every slide is 1440 px wide, its height set by its content, and the slides join with no gaps.

| Role | Font | Example in Tempo |
|---|---|---|
| Case study title / slide label | IBM Plex Mono Regular 40 | "Case study: Find the Tempo", "The problem" |
| Snapshot lede | Cormorant Regular 44 | the one-line description on S01 |
| Slide intro | Cormorant Regular 32 | the paragraph under a slide label |
| Meta label / value | IBM Plex Mono 17 / Cormorant Regular 26 | "Role" / "Solo: product, UX/UI and front end" |
| Decision number | IBM Plex Mono Bold 20 | "Decision 01" |
| Decision title | Cormorant Bold 40 | "Test demand before build" |
| "What I did" / "Why" labels | IBM Plex Mono Regular 17 | |
| What I did / Why body | Cormorant Regular 28 / Cormorant Medium 28 | |
| Option title | Cormorant Bold 36 | the two options on Constraints |
| Numbered signal / its name | IBM Plex Mono 32 / Cormorant 24 | "01" / "Repeat uploads" |
| Captions on screens | IBM Plex Mono 16–18 | "01 · Home" |

Decision cards reuse the local component "Tempo slide/Decision card" (34:5). The OpenBoard screens inside the slides keep their own type (Geist), as the Tempo screens kept theirs.

---

## Proposed slide order

| # | Slide | What it shows |
|---|---|---|
| 00 | Walkthrough | The 61 s walkthrough with the 4 chapter cards. It loops, muted, like the Tempo video. **You export the MP4** from the Figma frame "Walkthrough · 61s". |
| 01 | Snapshot | Role, timeline, tools, and links: the open-source GitHub repo, the Figma file, the prototype. |
| 02 | The problem | The tools I tried didn't let me tag and map my own references without paying. |
| 03 | Who it's for + success signals | Creatives who collect visual references. Three proposed signals. |
| 04 | Options | Use an existing tool, build on a CMS, or build a local-first app (chosen). No hard constraints. |
| 05 | Decisions 1–3 | Keep the images as plain files. Folders hold references, not copies. Ask before saving. |
| 06 | User flow | The FigJam flow mapped from the code: https://www.figma.com/board/8GCXIhNLdQGXa71mWtKNfH. You verify it against its pink open-question stickies; the slide uses the export group "OpenBoard user flow (export)". |
| 07 | Wireframes | 8–12 of the 26 annotated grey wireframes, with their numbered notes. |
| 08 | Hi-fi prototype · Add an image | Prototype screens joined by visible arrows: Add images → add card (tags, folders, filled) → image added. Decision 3 sits beside them. |
| 09 | Organise in grid | Select, ⌘-click, filter, fuzzy search, the detail panel. Decisions 4–6. |
| 10 | Canvas + mind map | A canvas per section, the right-click menu, the mind map and the libraries. Decisions 7–8. |
| 11 | Phone | The 4 phone screens (grid, drawer, detail sheet, add images). Decision 9. |
| 12 | Design system | Neutrals, one off-black primary, one tag colour, pastel states, Geist. Decisions 10–12. |
| 13 | What's next + reflection | It works for my own use; it is open source for other creatives. |

---

## Slide copy from your answers

### 01 Snapshot
- **Lede:** A local-first moodboard for creatives. Images stay as plain files in your own folder; OpenBoard adds tags, folders, notes, a canvas and a mind map. Open source.
- **Role:** Solo: everything — research, product, UX/UI, front end and back end. **(Yours)**
- **Timeline:** From 16 October 2026 (first commit). **(Check: add an end month, or "ongoing")**
- **Tools:** Figma, Claude, React, Vite, Node/Express, sharp, React Flow, Motion. **(Check)**
- **Links:** GitHub repo, labelled as an open-source project (MIT). Figma file and prototype — you set them to public yourself. **(Yours)**

### 02 The problem
I wanted one place for my own inspiration, organised my way: tags I choose, and a mind map of how they connect. The tools I tried didn't give me that for free. Pinterest takes your own images, but sorts them only into boards and sections, with no tags you control and no mind map. Are.na's free plan stops at 200 blocks. Miro's free plan allows 3 editable boards. **(Yours, with the limits checked on each site, 10 December 2026)**

> Note for you: Pinterest **does** let you upload your own images, free, on desktop and in the app ([Pinterest Help](https://help.pinterest.com/en/article/create-a-pin-from-an-image-or-video)). So the slide says the gap was tags and mind maps, not uploading. Are.na: [are.na/about](https://www.are.na/about). Miro: [miro.com/pricing](https://miro.com/pricing/).

### 03 Who it's for + success signals
- **Primary user:** creatives who collect visual references — designers, illustrators, art directors. **(Yours)**
- **Proposed success signals (Check — you asked me to suggest them):**
  - 01 Every new reference is saved with a tag, folder or note (the add card makes this the default).
  - 02 Any reference can be found again in seconds, by search or by tag.
  - 03 Other creatives run it from GitHub: stars, forks and issues.

### 04 Options
There were no hard constraints. **(Yours)**
- **Option 1, not chosen: use an existing tool.** Pinterest, Are.na or Miro. The tagging and mind maps I wanted were missing or behind a paywall.
- **Option 2, not chosen: build on a CMS.** I hadn't explored CMS tools when I started. (I have since found Pages CMS.) **(Yours)**
- **Option 3, chosen: a local-first app.** Easier for me to run and look after: images in a folder, no account, no server to rent. **(Yours)**

### 13 What's next + reflection
- **What happened:** OpenBoard does what I need, every day. It is open source under MIT, so other creatives can run it. **(Yours)**
- **What's next:** nothing is planned yet. I may look at Pages CMS for a hosted version. **(Check — keep or cut)**
- **What worked:** building exactly for my own workflow instead of bending another tool to it. **(Check)**
- **What I'd change:** **(Check — leave the slide without this line, or add one)**

---

## Decisions and why

### 1. Keep the images as plain files in a folder you choose
- **Decision:** OpenBoard points at any folder. The images stay where they are, and its own data sits in a hidden `.openboard/` folder beside them. No account, no cloud.
- **Why:** It is easier for me to run and look after than a CMS or a hosted service. Plain files also can't be locked inside a tool that closes or starts charging. **(Yours: "easier for me to handle"; the second sentence is Check)**

### 2. Folders hold references, not copies
- **Decision:** One image can sit in several folders and is stored once. Duplicates are found by their content (SHA-1) and reused.
- **Why:** One reference often fits several moods. Copies would waste disk space and drift apart when one is edited. **(Check)**

### 3. Ask before saving
- **Decision:** Dropping, pasting or choosing images opens a card for tags, folders, a "why I like it" note and a source link. Nothing is saved until you confirm, and Discard asks first.
- **Why:** The moment you save a reference is the moment you still remember why you liked it and where it came from. Later, an untagged pile is hard to search. **(Check)**

### 4. Search the way you remember, not by file name
- **Decision:** Fuzzy search covers names, tags, folders, notes and links, and accepts typos, missing letters and words out of order.
- **Why:** People remember a reference by a word in its note or a tag, not by `IMG_4821.jpg`. **(Check)**

### 5. Nothing is erased by accident
- **Decision:** Delete moves files to `.openboard/trash/` and keeps their details. The toast has Undo, and a Trash page restores images where they were, with their tags, folders, note, link and canvas spots. Deleting a folder or a tag keeps the images.
- **Why:** The folder holds the user's real files. A destructive action needs a way back, and the way back should be in the app, not in Finder. **(Check)**
- **Status:** Undo and the Trash page are on branch `fix-flow-risks`, not merged yet.

### 6. Pick up files from Finder straight away
- **Decision:** The folder is watched. Files copied in from Finder or Explorer appear live with an "Organize" prompt. A file renamed or moved there keeps its tags, folders and notes, matched by its bytes.
- **Why:** People keep using their own tools on the folder, so OpenBoard should follow the folder, not the other way round. **(Check)**
- **Status:** Keeping details on rename or move is on branch `fix-flow-risks`, not merged yet.

### 7. Three views of the same section
- **Decision:** Every section (all images, a folder, a tag, Untagged) opens as a grid, a canvas or a mind map.
- **Why:** The grid is for scanning, the canvas for arranging a mood, and the mind map for seeing how the tags connect. Tags and mind maps were the reason I built it. **(Check; the last sentence is Yours)**

### 8. A separate canvas for every folder and tag
- **Decision:** Each folder, tag and Untagged keeps its own canvas layout.
- **Why:** A layout made for one mood should not be broken by arranging another. **(Check)**

### 9. Reach it from your phone privately
- **Decision:** A computer that stays on runs OpenBoard, and Tailscale shares it over private HTTPS. Nothing is exposed to the internet or the Wi-Fi.
- **Why:** References are found on the phone, but they are private. HTTPS also makes pasting images work. **(Check — you run it on a laptop as a server, so this matches)**

### 10. Images first: one primary colour
- **Decision:** Neutral, low-contrast chrome. The only brand colour is off-black, used for the primary action, the active view and selection. Controls float over the work instead of sitting in bands.
- **Why:** The references must keep their own colour. Coloured chrome would compete with them. **(Yours — DESIGN.md principles 1 and 2)**

### 11. One colour for every tag
- **Decision:** Every tag uses the same pastel, sky `#a3c3ea`. Tags are told apart by their names.
- **Why:** Colour carries meaning only for states. Sky sits apart from the state colours (rose is danger, sage success, butter warning), so a tag never reads as a status. **(Yours — DESIGN.md principle 3)**

### 12. Every state designed
- **Decision:** Loading shows skeletons, empty states offer a next step ("Tags is empty"), errors name the fix, and disabled and focused controls look different from idle ones.
- **Why:** A blank or broken screen leaves you guessing what to do next. **(DESIGN.md principle 5; the why is Check)**

### 13. Map the flow from the code, then fix what it shows
- **Decision:** I mapped the user flow from the code, not from memory. It showed three risks: renaming a file in Finder lost its tags, trashed images could only come back through Finder, and closing the add card after a failed file said the saved images "won't be added". I fixed all three.
- **Why:** A flow drawn from memory shows the app I meant to build. A flow drawn from the code shows the app people actually use. **(Check — the why is mine; keep it if it sounds like you)**
- **Status:** The fixes are on branch `fix-flow-risks`, not merged yet. Slide 06 can show the risks in orange beside the flow.

---

## Answered 10 December 2026

1. Problem: Pinterest, Are.na and Miro didn't let you add your own inspiration with your own tags and mind maps, or put it behind a paywall.
2. For creatives. Success signals: you asked me to propose them (above).
3. No constraints. Local-first because it is easier for you to handle; you hadn't explored a CMS then (you have since found Pages CMS).
4. Everything was you.
5. User flow: map it from the code; you verify it later against its open notes.
6. Nothing planned; what exists works for you.
7. Link the repo, as an open-source project.
8. Show one tag colour. Never mention that tags had colours before.

## Still open

- Approve or correct the decisions marked **Check**, and the proposed success signals and What's next lines.
- The timeline end, or "ongoing".

---

## After you approve

1. Build the slides in Figma as a new page in "Portfolio — Design System": "OpenBoard · case study slides", 1440 wide, using the Tempo hierarchy above.
2. Export them and cut them into `img/openboard-deck/slide-NN.webp`, as for Tempo.
3. Build `design-openboard.html`, `design-openboard.md` and `machine-design-openboard.html` from the Tempo pages, and add OpenBoard to the projects list.
4. Run the site checks (`scripts/check-site.py` and the runtime check) and report the results before anything is pushed.
