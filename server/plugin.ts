import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { buildContext, explain } from './explanation';

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}
async function handle(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') { send(res, 405, { error: 'Use POST' }); return; }
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    send(res, 415, { error: 'Use application/json' }); return;
  }
  // Bound both the bytes and the time spent receiving a request.
  const timer = setTimeout(() => { if (!res.writableEnded) send(res, 408, { error: 'Request timeout' }); req.destroy(); }, 2000);
  try {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += Buffer.byteLength(chunk);
      if (size > 512) { send(res, 413, { error: 'Request too large' }); return; }
      chunks.push(Buffer.from(chunk));
    }
    const input = buildContext(JSON.parse(Buffer.concat(chunks).toString('utf8')));
    send(res, 200, await explain(input));
  } catch {
    if (!res.writableEnded && !res.destroyed) send(res, 400, { error: 'Invalid room or time request' });
  } finally { clearTimeout(timer); }
}
export function explanationPlugin(): Plugin {
  const middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0] !== '/api/explain') { next(); return; }
    void handle(req, res);
  };
  return { name: 'campus-mock-explanation',
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
