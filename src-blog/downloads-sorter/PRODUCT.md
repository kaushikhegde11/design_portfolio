# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + Tailwind v4 + framer-motion, the same stack as the Iconography Cheat Sheet. Source lives in the portfolio repo at `src-blog/downloads-sorter/`. The static build is copied to `blog/downloads-sorter/` and served from kaushikhegde.com (GitHub Pages). Relative asset paths (`base: './'`).

## Users

Mac users whose Downloads folder (or any other folder) fills up with loose files. They want to set up automatic sorting once and then stop thinking about it. They read the post to follow along and build the same thing on their own Mac.

## Product Purpose

A how-to blog post on Kaushik Hegde's portfolio: how to keep Downloads, or any folder, clean by sorting files into subfolders by file extension, automatically, as files arrive. Success is a reader who leaves with a working setup for their own folders.

## Positioning

The reader edits the folder and extension rules in the page, sees a live demo sort files with those rules, and takes away setup steps and a script generated from their own rules, not a generic list.

## Operating Context

- Main method: a macOS Shortcuts folder automation ("When items are added or modified in folder", subfolders ignored), with one Get Contents → Filter (Any of: File Extension is …) → Repeat → Move block per folder. The same actions can also be kept as a normal shortcut and run by hand or with `shortcuts run "<name>"`.
- Optional method: a shell script started by a launchd agent with `WatchPaths` on the folder.
- The reader's Mac must give Shortcuts (or the shell, for the script) access to the folder: Full Disk Access and Files & Folders.
- Files whose extension matches no rule stay where they are.

## Capabilities and Constraints

- Interactive pieces: a drop-and-sort demo, and an editable rules table (folders and extensions) that drives the demo.
- The rules table produces copyable Shortcuts steps and a downloadable file built from the reader's rules. A `.shortcut` file must be signed by macOS, so the page cannot generate one; the download is the shell script (and launchd plist).
- The post is a clean how-to. It does not tell the story of the author's own debugging or list the mistakes found along the way.
- Opens from a card in the Blogs section of the portfolio homepage, in a new tab.

## Brand Commitments

- Second post in the portfolio's Blogs series after the Iconography Cheat Sheet. Same level of interactivity and polish, but its own look (not the cheat sheet's charcoal and pastel palette).
- Writing voice: plain, direct English, as in the cheat sheet.

## Evidence on Hand

- Default rules (the author's working setup): PDFs and other files (pdf, doc, docx, txt, pages, rtf), Images (jpg, jpeg, png, heic, webp, gif), Presentations (ppt, pptx, key), Fonts (ttf, otf), Video (mp4, mov, mkv), Audio (mp3, wav, m4a), Zip files (zip, rar, 7z), Installers (dmg, pkg), Spread sheets (xls, xlsx, csv, numbers).
- The author's automation runs in the background on macOS Tahoe.
- No screenshots of the Shortcuts app on hand. No reader numbers, testimonials or claims to cite.

## Product Principles

1. The reader's own rules, not ours: every demo and every output follows what they typed.
2. Show the sort happening before explaining it.
3. Steps they can copy exactly, in the order the app asks for them.
4. No backstory, no filler: only what the reader needs to set it up.

## Accessibility & Inclusion

Keyboard-operable demo and table, visible focus, reduced-motion support, and WCAG 2.2 AA contrast, as in the cheat sheet.
