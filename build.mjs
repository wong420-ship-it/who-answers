import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');

const css = read('styles.css');
const js = [
  "const K='#1b1b2f';",
  read('sprites.js'),
  read('content.js'),
  read('cutscenes.js'),
  read('engine.js')
].join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Who Answers?</title>
<meta name="claude:search" content="A pocket role-playing game that explains who is legally responsible when an AI system causes harm. Players battle Harm Beasts drawn from real cases (a chatbot's false promise, an AI agent deleting data, a hiring screener, a driver-assist crash, AI agents hacking a company) by choosing which party answers and which legal claim applies, breaking the loopholes companies raise, then reading the real verdict. Pixel-art sprites, animated pre-battle cutscenes, turn-based battles, an interactive quest map, an evidence drawer, a codex of plain-language legal terms and an answer chart, in the style of a classic JRPG.">
<meta property="og:type" content="website">
<meta property="og:title" content="Who Answers? | AI Liability Pocket RPG">
<meta property="og:description" content="When an AI system causes harm, who is legally responsible? Battle six Harm Beasts from real cases, break corporate loopholes, and learn the rules.">
<meta property="og:url" content="https://who-answers-production.up.railway.app/">
<meta property="og:image" content="https://who-answers-production.up.railway.app/assets/cs-phantom-0.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' shape-rendering='crispEdges'%3E%3Crect width='16' height='16' rx='3' fill='%23101a4c'/%3E%3Crect x='7' y='3' width='2' height='10' fill='%23ffd23f'/%3E%3Crect x='3' y='4' width='10' height='2' fill='%23ffd23f'/%3E%3Crect x='5' y='12' width='6' height='2' fill='%23ffd23f'/%3E%3Crect x='2' y='7' width='4' height='2' fill='%235ff2c8'/%3E%3Crect x='10' y='7' width='4' height='2' fill='%23ff5a5f'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;600&family=Press+Start+2P&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body>
<header class="top">
<button class="logo" data-act="home">Who Answers?</button>
<nav aria-label="Game">
<button class="nav-tab" data-act="map" data-nav="map">Quest</button>
<button class="nav-tab" data-act="practice" data-nav="practice">Practice</button>
<button class="nav-tab" data-act="codex" data-nav="codex">Codex</button>
<button class="nav-util" data-act="sound" id="snd">SFX</button>
<button class="nav-util" data-act="theme" id="theme">Night</button>
</nav>
</header>
<div id="teach-slot"></div>
<main id="app"><p>Loading the quest…</p></main>
<div id="live" class="sr" aria-live="polite"></div>
<div id="fx" aria-hidden="true"></div>
<section id="print-sheet" class="print-sheet" aria-hidden="true"></section>
<script>
{
${js}
}
</script>
</body>
</html>`;

if (/\u2014/.test(html)) {
  throw new Error('Em dash detected in generated index.html');
}
new Function(js);

const outPath = path.join(root, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built index.html (${html.length} bytes)`);
