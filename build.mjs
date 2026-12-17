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
<main id="app"><p>Loading the quest…</p></main>
<div id="live" class="sr" aria-live="polite"></div>
<div id="fx" aria-hidden="true"></div>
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
