# Who Answers?

A 16-bit pocket RPG about one question: when an AI system causes harm, who is legally responsible?

Live demo: https://who-answers-production.up.railway.app/

Created by **Jonathan Wong** (Wharton EMBA, LGST 6420 Accountable AI) with Claude and Antigravity. Facts checked against court records and news reports as of December 2026. A study tool, not legal advice.

## Features

- **6 real-world cases** with 16-bit pixel-art battlegrounds and pre-battle cutscenes: *Moffatt v. Air Canada* (2024), the PocketOS agent deletion (2026), *Mobley v. Workday* (pending), *Benavides v. Tesla* (2025, appeal pending), the Hugging Face incident (2026), and open legal questions.
- **Core RPG loop:** Pick who answers and which legal claim applies, break corporate loopholes, inspect the in-battle Evidence Drawer (`E`) or Ask the Owl (`H`), charge the Verdict Gauge (`V`), and guess the real jury split in *Benavides v. Tesla*.
- **Change-One-Fact What-Ifs:** Every Verdict scroll includes two clickable hypothetical shifts to spark class discussion.
- **Practice tab:**
  - **Daily Docket:** 5 seeded cases per day (same puzzle for everyone), daily streaks, and a copyable emoji grid.
  - **Rapid Docket:** 60-second lightning round on cleared cases.
  - **New Cases:** 3-heart survival mode across 24 hypothetical practice cases (each clearly labeled as not a real lawsuit).
  - **Challenge-a-Friend links:** Share seeded Rapid Docket or New Cases runs (`?c=r-<seed>-<score>` or `?c=e-<seed>-<score>`).
- **Codex tab:** Plain-language legal terms, trophies, shareable Advocate Card (text + sprite-drawn PNG badge), and a 1-page printable study sheet.
- **Procedural audio:** Browser-generated chiptune SFX, character voice blips, and adaptive music tracks.

## Instructor & Classroom Guide

- **Presenter Mode:** Open `https://who-answers-production.up.railway.app/?teach=1` to show a slim top jump bar. Jump directly to any case (`1` to `6`), Cutscene, Battle, Loophole, Jury Split slider, Verdict, Answer Chart, or Printable Study Sheet without playing through earlier turns. Presenter Mode also unlocks Practice modes automatically.
- **Daily Docket link:** `/?daily=1` opens today's 5-case puzzle directly.
- **Printable Study Sheet:** Click `Print study sheet` inside `Codex -> Terms` (or in Presenter Mode) for a clean print-ready summary of the Answer Chart, all 6 cases, and all legal terms.
- **Freshness tags:** Pending cases show `As of Dec 2026 · Check for newer rulings` so future classes know where to look for updates.

## Project Structure

- `src/content.js`: Roles, claims, Codex terms, the 6 real cases, Answer Chart, jury split data, 24 hypotheticals (`HYPOS`), and Verdict discussion prompts (`WHATIFS`).
- `src/cutscenes.js`: Pre-battle cutscene definitions (with WebP artwork and animated stamp overlays) and Evidence Drawer exhibits.
- `src/sprites.js`: 2-frame pixel-art sprites, title scene, and battle arena layers.
- `src/engine.js`: State, audio synth, combat choreography, Practice modes, Presenter Mode, Advocate Card PNG export, and printing.
- `src/styles.css`: Day/Night themes, responsive desktop and 375px mobile layouts, animations, reduced-motion rules, and print CSS.
- `assets/`: 26 optimized 960x540 `.webp` battleground and cutscene illustrations.
- `build.mjs`: Bundles `src/` into the single self-contained `index.html`.
- `server.js`: Zero-dependency Node static server (serves `index.html`, `/assets/*.webp`, and `/healthz` with strict CSP headers).

## Run Locally & Build

```bash
npm run build
npm start
```

Then open http://localhost:3000.

## Updating a Ruling or Adding a Case

1. Edit the case's `verdict.status`, `verdict.what`, or `sources` inside `src/content.js` (and `EVIDENCE` in `src/cutscenes.js` if needed).
2. Add or adjust discussion prompts in `WHATIFS` inside `src/content.js`.
3. Rebuild the single-file bundle: `npm run build`.
4. Test locally with `npm start`, then deploy to your static host or Railway.

## License

MIT License. See [LICENSE](LICENSE). Attribution to Jonathan Wong / Wharton LGST 6420 appreciated when sharing or adapting.
