import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const assets={'/':'index.html','/index.html':'index.html','/styles.css':'styles.css','/app.mjs':'app.mjs','/engine.mjs':'engine.mjs'},types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',mjs:'application/javascript; charset=utf-8'};
const port=Number(process.env.PORT||4175);
createServer(async(req,res)=>{const file=assets[new URL(req.url,'http://localhost').pathname];if(!file||req.method!=='GET'){res.writeHead(404);return res.end('Not found');}
try{const bytes=await readFile(new URL(file,import.meta.url));res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"});res.end(bytes);}catch{res.writeHead(500);res.end('Unable to read asset');}}).listen(port,'127.0.0.1',()=>console.log('LedgerMatch: http://127.0.0.1:'+port));
