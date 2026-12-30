import http from "node:http";import {readFile} from "node:fs/promises";import path from "node:path";import {fileURLToPath} from "node:url";
const root=path.dirname(fileURLToPath(import.meta.url));
const files={"index.html":"text/html; charset=utf-8","styles.css":"text/css; charset=utf-8","app.mjs":"text/javascript; charset=utf-8","engine.mjs":"text/javascript; charset=utf-8"};
const port=Number(process.env.PORT||4174);
http.createServer(async(req,res)=>{try{
 if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);return res.end();}
 const name=new URL(req.url,"http://127.0.0.1").pathname.replace(/^\//,"")||"index.html";
 if(!Object.hasOwn(files,name)){res.writeHead(404);return res.end("Not found");}
 const body=await readFile(path.join(root,name));
 res.writeHead(200,{"Content-Type":files[name],"X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'self';script-src 'self';style-src 'self';connect-src 'none';object-src 'none';base-uri 'none';form-action 'none'","Cache-Control":"no-store"});
 res.end(req.method==="HEAD"?undefined:body);
 }catch{res.writeHead(500);res.end("Server error");}}).listen(port,"127.0.0.1",()=>console.log("http://127.0.0.1:"+port));
