// Minimal static development server. No external packages or production server claims.
import http from 'node:http';import path from 'node:path';import fs from 'node:fs/promises';import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.md':'text/plain; charset=utf-8'};
const distFiles=new Set(['index.html','styles.css','engine.mjs','app.mjs','README.md']);
const port=Number(process.env.PORT||4173);
http.createServer(async(req,res)=>{try{if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}const name=new URL(req.url,'http://127.0.0.1').pathname.replace(/^\//,'')||'index.html';if(!distFiles.has(name)){res.writeHead(404);return res.end('Not found');}const body=await fs.readFile(path.join(root,name));res.writeHead(200,{'Content-Type':types[path.extname(name)],'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self';script-src 'self';style-src 'self' 'unsafe-inline';connect-src 'none';object-src 'none';base-uri 'self';form-action 'none'"});res.end(req.method==='HEAD'?undefined:body);}catch{res.writeHead(500);res.end('Server error');}}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port));
