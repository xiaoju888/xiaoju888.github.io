import http from 'node:http';
import { existsSync, createReadStream } from 'node:fs';
import { resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';

const directory = dirname(fileURLToPath(import.meta.url));
for (const file of [resolve(directory, '../.env'), resolve(directory, '.env')]) {
  if (existsSync(file)) process.loadEnvFile(file);
}
const publicRoot = resolve(directory, 'docs');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
http.createServer(async (req, res) => {
  try {
    if (req.url === '/api/chat' && req.method === 'POST') {
      if (!process.env.DEEPSEEK_API_KEY) {
        res.writeHead(503).end(JSON.stringify({ message: '服务端未配置 DEEPSEEK_API_KEY' }));
        return;
      }
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (Buffer.byteLength(body) > 128000) {
          res.writeHead(413).end();
          return;
        }
      }
      const { messages } = JSON.parse(body);
      if (!Array.isArray(messages)) { res.writeHead(400).end(); return; }
      const base = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '');
      const upstream = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: process.env.DEEPSEEK_MODEL || 'deepseek-chat', messages, max_tokens: 2000, stream: true }),
        signal: AbortSignal.timeout(120000)
      });
      if (!upstream.ok) {
        res.writeHead(upstream.status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ message: 'AI 服务请求失败，请检查服务端配置' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
      Readable.fromWeb(upstream.body).pipe(res);
      return;
    }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(publicRoot, '.' + (pathname === '/' ? '/html/ai_chat.html' : pathname));
    if (!file.startsWith(publicRoot + sep) || !existsSync(file)) { res.writeHead(404).end(); return; }
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    const stream = createReadStream(file);
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ message: 'AI 请求失败' }));
    else res.end();
  }
}).listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log('Blog: http://localhost:3000'));
