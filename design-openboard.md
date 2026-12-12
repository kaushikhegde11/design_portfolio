# OpenBoard

A local-first moodboard for creatives. Images stay as plain files in your own folder; OpenBoard adds tags, folders, notes, a canvas and a mind map. Open source.

- **Role:** Solo: research, product, UX/UI, front end and back end.
- **Timeline:** October 2026 to now. First commit on 16 October 2026.
- **Tools:** Figma, Claude, React, Vite, Node and Express, sharp, React Flow, Motion.
- **Status:** Open source under MIT, on GitHub. I use it every day.
- [Repository (open source, MIT)](https://github.com/kaushikhegde11/OpenBoard)
- [Clickable prototype](https://www.figma.com/proto/5n1goyplHCxJy6IuiPIAj4?node-id=13-2&starting-point-node-id=13%3A2)
- [Figma file: wireframes and hi-fi screens](https://www.figma.com/design/5n1goyplHCxJy6IuiPIAj4)
- [User flow board](https://www.figma.com/board/8GCXIhNLdQGXa71mWtKNfH)

## The problem

I wanted one place for my own inspiration, organised my way: tags I choose, and a mind map of how they connect. The tools I tried didn't give me that for free.

- **Pinterest** takes your own images, but sorts them only into boards and sections. No tags you control, no mind map.
- **Are.na:** the free plan stops at 200 blocks.
- **Miro:** the free plan allows 3 editable boards.

Free-plan limits checked on each site, 10 December 2026.

## Who it's for

**Primary user:** creatives who collect visual references: designers, illustrators and art directors. I am the first of them: I tag every reference I save, and add a note or a source link when it needs one.

**Success signals:**

1. Every new reference is saved with at least one tag.
2. Any reference can be found again in seconds, by search or by tag.
3. Other creatives run it from GitHub: stars, forks and issues.

## Options

There were no hard constraints. The question was where my references should live.

1. **Not chosen: use an existing tool.** Pinterest, Are.na or Miro. The tagging and mind maps I wanted were missing or behind a paywall.
2. **Not chosen: build on a CMS.** I hadn't explored CMS tools when I started. I have since found Pages CMS.
3. **Chosen: a local-first app.** Easier for me to run and look after: images in a folder, no account, no server to rent.

## Decisions and why

### Decision 01: Keep the images as plain files in a folder you choose

- **What I did:** OpenBoard points at any folder. The images stay where they are; its own data sits in a hidden .openboard folder beside them. No account, no cloud.
- **Why:** It is easier for me to run and look after than a CMS or a hosted service. Plain files can't be locked inside a tool that closes or starts charging.

### Decision 02: Folders hold references, not copies

- **What I did:** One image can sit in several folders and is stored once. A duplicate is found by its content and reused, never copied.
- **Why:** One reference often fits several moods. Copies would waste disk space and drift apart when one is edited.

## User flow

I mapped every step, branch and error state from the code, not from memory. Orange notes mark the three risks it showed.

The flow: find a reference, open OpenBoard (on the laptop, or on the phone over Tailscale), add images (drag, paste or the Add images page), fill in the add card (tags, folders, a note, a source link; nothing is saved yet), add or discard (Discard asks first), save each file (the same bytes reuse the file already on the board), then open a section as a grid, a canvas or a mind map. A side path: files copied into the folder in Finder show up with an Organize prompt.

### Decision 03: Map the flow from the code, then fix what it shows

- **What I did:** The map showed three risks: a file renamed in Finder lost its tags, trashed images came back only through Finder, and closing the add card after a failed file said saved images "won't be added". I fixed all three.
- **Why:** A flow drawn from memory shows the app I meant to build. A flow drawn from the code shows the app I actually use.
- **Status:** The fixes are built and tested on a branch, not merged yet.

### How I use it (my answers on the flow board)

- **Opens it:** on the laptop, and on the phone over Tailscale.
- **Adds through:** the Add images page.
- **Fills in:** a tag, every time. A note or a source link when the reference needs one.
- **Views:** grid, canvas and mind map, all of them regularly.
- **From Finder:** almost never: it skips asking why I saved the image.

## Wireframes

Twenty-six grey wireframes, 22 desktop and 4 phone, each with numbered notes. The case study shows six: all images in the grid, search, the add card with the tag picker, the discard check, the canvas and the mind map.

## Hi-fi prototype: add an image

Eleven desktop screens and four phone screens, built from the code and wired as a clickable prototype. Menus, dialogs and selections open as overlays and component states, not extra screens. Adding an image: 1 Add images page, 2 add card with tags, 3 add card with tags, folders, note and link, 4 image added.

### Decision 04: Ask before saving

- **What I did:** Dropping, pasting or choosing images opens a card for tags, folders, a "why I like it" note and a source link. Nothing is saved until I confirm, and Discard asks first.
- **Why:** Saving is the moment I still remember why I liked it. Files copied in through Finder skip that step, which is why I almost never add them that way.

## Organise in grid

### Decision 05: Search the way you remember

- **What I did:** Fuzzy search covers names, tags, folders, notes and links, and accepts typos, missing letters and words out of order.
- **Why:** I remember a reference by a word in its note or a tag, not by IMG_4821.jpg.

### Decision 06: Nothing is erased by accident

- **What I did:** Move to trash asks first and keeps the files in .openboard/trash with their details. Undo sits on the toast, and a Trash page restores them. Deleting a folder or a tag keeps the images.
- **Why:** The folder holds my real files. A destructive action needs a way back, and the way back belongs in the app, not in Finder.
- **Status:** Undo and the Trash page are built on a branch, not merged yet.

### Decision 07: Follow the folder, not the other way round

- **What I did:** The folder is watched. Files copied in from Finder appear live with an Organize prompt that opens the add card. A file renamed or moved there keeps its tags, folders and notes, matched by its bytes.
- **Why:** When files do arrive outside the app, the Organize prompt brings them back to the question the add card asks: why did I save this?
- **Status:** Keeping details on rename or move is built on a branch, not merged yet.

## Canvas and mind map

Grid for scanning, canvas for arranging a mood, mind map for how the tags connect.

### Decision 08: Three views of the same section

- **What I did:** Every section, whether all images, a folder, a tag or Untagged, opens as a grid, a canvas or a mind map.
- **Why:** Each view answers a different question, and I use all three regularly. Tags and mind maps were the reason I built it.

### Decision 09: A separate canvas for every folder and tag

- **What I did:** Each folder, tag and Untagged keeps its own canvas layout, saved after every change.
- **Why:** A layout made for one mood should not be broken by arranging another.

## Phone

Four phone screens: the grid, the drawer with sections, folders and tags, the detail sheet, and Add images.

### Decision 10: Reach it from my phone, privately

- **What I did:** OpenBoard runs on my laptop, and Tailscale shares it with my phone over private HTTPS. Nothing is open to the internet or the Wi-Fi.
- **Why:** I mostly use it on the laptop, but references turn up on the phone, and they are private. HTTPS also lets pasting images work on the phone.

## Design system

Neutral, low-contrast chrome, so the references keep their own colour. One off-black primary, one pastel for tags, and pastel states only where they carry meaning.

- Background #F6F6F5, panel and cards #FBFBFA, lines and borders #E7E7E4.
- Text and the one primary #18181A, secondary text #48484C, muted text #707075.
- Tag, sky #A3C3EA.
- Danger: text #9A3A30 on #FBE6E3. Success: text #2F6A40 on #E3F2E7. Warning: text #7F5D1C on #F9EFD9.
- Type: Geist, 13 px base. Icons: Phosphor, regular weight. Radius: 6 px for controls, 10 px for surfaces. Every text pair passes WCAG AA.

### Decision 11: Images first: one primary colour

- **What I did:** The only brand colour is off-black, used for the primary action, the active view and selection. Controls float over the work instead of sitting in bands.
- **Why:** The references must keep their own colour. Coloured chrome would compete with them.

### Decision 12: One colour for every tag

- **What I did:** Every tag uses the same pastel, sky #A3C3EA. Tags are told apart by their names.
- **Why:** Colour carries meaning only for states. Sky sits apart from them (rose is danger, sage success, butter warning), so a tag never reads as a status.

### Decision 13: Every state designed

- **What I did:** Loading shows skeletons, empty states offer a next step, errors name the fix, and disabled and focused controls look different from idle ones.
- **Why:** A blank or broken screen leaves you guessing what to do next.

## What's next

**What happened:**

- OpenBoard does what I need, every day, on my laptop and my phone.
- It is open source, so other creatives can run it.

**What's next:**

- Nothing else is planned. I may look at Pages CMS for a hosted version.

**What worked:** building exactly for my own workflow, instead of bending another tool to it.

**What I'd change:** map the flow from the code. It found three risks in features I already used every day for data recovery, accidental delete and restoring lost data.
