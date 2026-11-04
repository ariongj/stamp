import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
  let pathname;
  try { pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname); } catch { res.writeHead(400);res.end();return; }
  if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
  const target=path.resolve(root, '.'+(pathname==='/'?'/index.html':pathname));
  if (!target.startsWith(root+path.sep)) {res.writeHead(403);res.end();return;}
  const found=fs.existsSync(target)&&fs.statSync(target).isFile();
  const file=found?target:path.join(root,'404.html');
  const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",'Cache-Control':'no-cache'};
  if(!fs.existsSync(file)){res.writeHead(404,headers);res.end('Not found');return;}
  res.writeHead(found?200:404,headers);
  if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
});
server.listen(3390,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:3390'));
