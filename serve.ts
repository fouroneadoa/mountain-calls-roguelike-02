// Tiny static server for local screenshots: node serve.ts [port]
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const port = parseInt(process.argv[2] || '8137', 10);
const types: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json',
};
createServer((req, res) => {
  const path = normalize(decodeURIComponent((req.url || '/').split('?')[0]));
  const file = join(process.cwd(), 'game', path === '/' ? 'index.html' : path);
  if (!file.startsWith(join(process.cwd(), 'game')) || !existsSync(file)) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'text/plain' });
  res.end(readFileSync(file));
}).listen(port, () => console.log('serving game/ on', port));
