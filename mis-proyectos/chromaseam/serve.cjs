const http=require("node:http"),fs=require("node:fs/promises"),path=require("node:path");
const types={"index.html":"text/html; charset=utf-8","styles.css":"text/css; charset=utf-8","engine.js":"text/javascript; charset=utf-8","app.js":"text/javascript; charset=utf-8"};
const port=Number(process.env.PORT||4177);
http.createServer(async(req,res)=>{
 if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);return res.end();}
 try{
 const name=new URL(req.url,"http://127.0.0.1").pathname.replace(/^\//,"")||"index.html";
 if(!Object.hasOwn(types,name)){res.writeHead(404);return res.end("Not found");}
 const body=await fs.readFile(path.join(__dirname,name));res.writeHead(200,{"Content-Type":types[name],"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"});res.end(req.method==="HEAD"?undefined:body);
 }catch{res.writeHead(500);res.end("Server error");}
}).listen(port,"127.0.0.1",()=>console.log("http://127.0.0.1:"+port));
