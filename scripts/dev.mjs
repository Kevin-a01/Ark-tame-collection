import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';

const root = fileURLToPath(new URL('../', import.meta.url));
const portArg = process.argv.indexOf('--port');
const hostArg = process.argv.indexOf('--host');
const host = hostArg !== -1 ? process.argv[hostArg + 1] || '0.0.0.0' : '127.0.0.1';
const port = Number(portArg !== -1 ? process.argv[portArg + 1] : process.env.PORT || 5173);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp' };

http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    // Only serve the actual frontend files.
    if (!/^(index\.html|style\.css|hero\.webp|src\/[a-zA-Z0-9_/-]+\.js)$/.test(relative)) {
      res.writeHead(404).end('Not found');
      return;
    }
    const filename = path.resolve(root, relative);
    const contents = await readFile(filename);
    res.writeHead(200, {
      'Content-Type': types[path.extname(filename)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    }).end(contents);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, host, () => {
  console.log(`ARK Field Guide: http://${host}:${port}`);
});
