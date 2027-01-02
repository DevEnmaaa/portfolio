const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
class Element{constructor(){this.handlers={};this.value="";this.textContent="";this.style={};}addEventListener(n,fn){this.handlers[n]=fn;}fire(n,event={preventDefault(){}}){return this.handlers[n](event);}click(){}remove(){}}
const E=require("../engine.js");
test("entry script: initial view, input, swap, suggestions, export, import, rejection",async()=>{
 const ids=Object.fromEntries("fgHex bgHex fgColor bgColor ratio fill aaNormal aaaNormal aaLarge aaaLarge preview suggestion code error status paletteForm swap paper mint low useMono cssDownload jsonDownload import".split(" ").map(id=>[id,new Element()]));
 let captured,download;
 const context={Chromaseam:E,document:{getElementById:id=>ids[id],body:{append(){}},createElement:()=>{let a=new Element();a.click=()=>{download=a.download;};return a;}},URL:{createObjectURL:b=>{captured=b;return"blob:fixture";},revokeObjectURL(){}},Blob,setTimeout:fn=>fn()};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../app.js"),"utf8"),context);
 assert.equal(ids.fgHex.value,"#21306B");assert.equal(ids.ratio.textContent,E.contrast("#21306b","#fcf6e9").toFixed(2)+":1");
 ids.fgHex.value="#777";ids.bgHex.value="#fff";ids.paletteForm.fire("submit");
 assert.equal(ids.ratio.textContent,"4.48:1");assert.equal(ids.aaNormal.textContent,"No cumple");assert.equal(ids.aaLarge.textContent,"Cumple");
 ids.swap.fire("click");assert.equal(ids.fgHex.value,"#FFFFFF");assert.equal(ids.bgHex.value,"#777777");assert.equal(ids.ratio.textContent,"4.48:1");
 ids.useMono.fire("click");assert.equal(ids.fgHex.value,E.bestMono("#777").color);
 let old=ids.ratio.textContent;ids.bgHex.value="blue";ids.paletteForm.fire("submit");assert.match(ids.error.textContent,/hex|RGB/);assert.equal(ids.ratio.textContent,old);
 ids.cssDownload.fire("click");assert.equal(download,undefined);
 ids.mint.fire("click");assert.equal(ids.fgHex.value,"#173C34");assert.equal(ids.preview.style.backgroundColor,"#D9F5E8");
 ids.cssDownload.fire("click");assert.equal(download,"chromaseam.css");assert.match(await captured.text(),/--text: #173C34/);
 ids.jsonDownload.fire("click");assert.equal(download,"chromaseam.json");const json=await captured.text();
 ids.low.fire("click");assert.equal(ids.aaNormal.textContent,"No cumple");
 await ids.import.fire("change",{target:{value:"demo.json",files:[{size:json.length,text:async()=>json}]}});assert.equal(ids.fgHex.value,"#173C34");
 await ids.import.fire("change",{target:{value:"bad.json",files:[{size:3,text:async()=>"bad"}]}});assert.match(ids.status.textContent,/No se modificó/);assert.equal(ids.fgHex.value,"#173C34");
 ids.fgColor.fire("input",{target:{value:"#111111"}});assert.equal(ids.preview.style.color,"#111111");
});
