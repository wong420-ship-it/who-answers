// Tiny static server for Railway. No dependencies.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const page = fs.readFileSync(path.join(__dirname, 'index.html'));
const assets = new Map();

const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; frame-ancestors 'none'",
};

http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  const m = /^\/assets\/([a-z0-9-]+\.webp)$/.exec(url);
  if (m) {
    let buf = assets.get(m[1]);
    if (!buf) {
      const p = path.join(__dirname, 'assets', m[1]);
      if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
      buf = fs.readFileSync(p);
      assets.set(m[1], buf);
    }
    res.writeHead(200, {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.end(req.method === 'HEAD' ? undefined : buf);
  }
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, headers);
    return res.end(req.method === 'HEAD' ? undefined : page);
  }
  res.writeHead(302, { Location: '/' });
  res.end();
}).listen(PORT, () => console.log(`Who Answers? on port ${PORT}`));
