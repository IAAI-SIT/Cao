import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// This local-only server deliberately mounts the site at /Cao/.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.CAO_PREVIEW_PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid CAO_PREVIEW_PORT');
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.tex':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8'};
export const server = http.createServer(async (request,response) => {
  if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405); response.end(); return; }
  const url = new URL(request.url,'http://127.0.0.1:' + port);
  if (url.pathname === '/' || url.pathname === '/Cao') { response.writeHead(302,{Location:'/Cao/'}); response.end(); return; }
  if (!url.pathname.startsWith('/Cao/')) { response.writeHead(404); response.end('Not found'); return; }
  try {
    const relative = decodeURIComponent(url.pathname.slice('/Cao/'.length)) || 'index.html';
    const target = path.resolve(root,relative);
    if (!target.startsWith(root + path.sep) || relative.split(/[\\/]/).some(part=>part.startsWith('.'))) throw Error('Blocked path');
    const realTarget = await fs.realpath(target);
    if (!realTarget.startsWith(root + path.sep) || !mime[path.extname(target)]) throw Error('Blocked file');
    const body = await fs.readFile(realTarget);
    response.writeHead(200,{'Content-Type':mime[path.extname(target)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (_) { response.writeHead(404); response.end('Not found'); }
});
export const ready = new Promise((resolve,reject) => {
  server.once('error',reject);
  server.listen(port,'127.0.0.1',() => {
    console.log('Local academic site: http://127.0.0.1:' + port + '/Cao/');
    resolve(server);
  });
});
await ready;
