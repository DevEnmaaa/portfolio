import test from "node:test";import assert from "node:assert/strict";
import {templates,blank,sample,clean,validate,validDate,compose,xml,documentXml,crc32,zipStore,createDocx,filename} from "../engine.mjs";
function parseZip(a){const dv=new DataView(a.buffer,a.byteOffset,a.byteLength),d=new TextDecoder(),files={};let p=0;
 while(dv.getUint32(p,true)===0x04034b50){const crc=dv.getUint32(p+14,true),length=dv.getUint32(p+18,true),nl=dv.getUint16(p+26,true),ex=dv.getUint16(p+28,true),start=p+30+nl+ex;
 const name=d.decode(a.slice(p+30,p+30+nl)),data=a.slice(start,start+length);assert.equal(crc32(data),crc);files[name]=d.decode(data);p=start+length;}
 const end=a.length-22,cdStart=dv.getUint32(end+16,true);assert.equal(dv.getUint32(end,true),0x06054b50);assert.equal(cdStart,p);assert.equal(dv.getUint16(end+10,true),Object.keys(files).length);
 let q=cdStart;for(const name of Object.keys(files)){assert.equal(dv.getUint32(q,true),0x02014b50);const nl=dv.getUint16(q+28,true),ex=dv.getUint16(q+30,true),cl=dv.getUint16(q+32,true);assert.equal(d.decode(a.slice(q+46,q+46+nl)),name);const off=dv.getUint32(q+42,true);assert.equal(dv.getUint32(off,true),0x04034b50);q+=46+nl+ex+cl;}assert.equal(q,end);return files;}
test("blank validation identifies mandatory inputs",()=>assert.equal(Object.keys(validate(blank())).length,7));
test("all populated templates valid",()=>{for(const key of Object.keys(templates))assert.deepEqual(validate(sample(key)),{});});
test("sample is independent",()=>{const a=sample();a.organization="different";assert.notEqual(sample().organization,a.organization);});
test("unknown template is rejected",()=>assert.ok(validate({...sample(),template:"__proto__"}).template));
test("unknown sample is rejected",()=>assert.throws(()=>sample("missing"),RangeError));
test("whitespace invalid",()=>assert.ok(validate({...sample(),recipient:"  "}).recipient));
test("optional fields blank allowed",()=>assert.deepEqual(validate({...sample(),address:"",position:""}),{}));
test("length boundaries",()=>{assert.deepEqual(validate({...sample(),organization:"Á".repeat(160)}),{});assert.ok(validate({...sample(),organization:"Á".repeat(161)}).organization);});
test("real calendar dates",()=>{assert.ok(validDate("2024-02-29"));assert.ok(!validDate("2026-02-29"));assert.ok(!validDate("2026-11-31"));assert.ok(!validDate("1899-12-31"));});
test("strip invalid XML controls; keep accents and emoji",()=>assert.equal(clean(" Hola\u0000á🟩\r\nhola "),"Holaá🟩\nhola"));
test("escape XML special chars",()=>assert.equal(xml("a&b <x> \"q\" 'z'"),"a&amp;b &lt;x&gt; &quot;q&quot; &apos;z&apos;"));
test("composed content matches template selection",()=>assert.ok(compose(sample("confirmation")).some(x=>x.text.includes("constancia"))));
test("empty preview has placeholders",()=>assert.ok(compose(blank()).some(x=>x.text==="[Organización]")));
test("line breaks produce independent paragraphs",()=>assert.ok(compose({...sample(),detail:"Uno\nDos"}).some(x=>x.text==="Dos")));
test("DOCX export refuses invalid input",()=>assert.throws(()=>createDocx(blank()),RangeError));
test("document uses editable Word paragraphs and escaped values",()=>{const text=documentXml({...sample(),recipient:"María & José <prueba>"});assert.ok(text.includes("María &amp; José &lt;prueba&gt;"));assert.ok(text.includes("<w:p>"));assert.ok(text.includes("<w:pgSz"));assert.ok(!text.includes("<w:drawing"));});
test("CRC32 canonical vector",()=>assert.equal(crc32(new TextEncoder().encode("123456789")),0xcbf43926));
test("ZIP entries and offsets/CRCs verify",()=>assert.deepEqual(parseZip(zipStore({"one.txt":"hola","x.json":"{}"})),{"one.txt":"hola","x.json":"{}"}));
test("DOCX contains every essential OOXML part",()=>{const parts=parseZip(createDocx(sample()));assert.deepEqual(Object.keys(parts),["[Content_Types].xml","_rels/.rels","word/document.xml"]);assert.ok(parts["_rels/.rels"].includes('Target="word/document.xml"'));assert.ok(parts["[Content_Types].xml"].includes('PartName="/word/document.xml"'));});
test("safe download filename",()=>{assert.equal(filename({...sample(),subject:"Solicitud / Águila: ayuda"}),"solicitud-aguila-ayuda.docx");assert.equal(filename({...sample(),subject:"../../"}),"carta.docx");});
