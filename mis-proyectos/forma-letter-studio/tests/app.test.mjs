import test from "node:test";import assert from "node:assert/strict";
import {blank} from "../engine.mjs";
// Integration harness: exercise the actual app module without a browser dependency.
// It models form values, text-only rendering, button events and the generated Blob.
class Element {
 constructor(){this.handlers={};this.children=[];this.textContent="";this.value="";this.attributes={};}
 addEventListener(name,fn){this.handlers[name]=fn;}
 fire(name){this.handlers[name]?.({preventDefault(){}});}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(k,v){this.attributes[k]=v;}
 removeAttribute(k){delete this.attributes[k];}
 focus(){this.focused=true;}
 append(e){this.children.push(e);}
 remove(){}
}
test("entry module integrates sample, form changes, validation, download and reset",async()=>{
 const ids=Object.fromEntries(["letter","progress","meter","counter","paper","error","notice","sample","clear"].map(id=>[id,new Element()]));
 const form=ids.letter;form.elements=Object.fromEntries(Object.keys(blank()).map(k=>[k,new Element()]));
 let blob,download;globalThis.FormData=class {constructor(f){this.f=f;}*[Symbol.iterator](){for(const [key,input] of Object.entries(this.f.elements))yield [key,input.value];}};
 globalThis.document={getElementById:id=>ids[id],body:new Element(),createElement:tag=>{const e=new Element();if(tag==="a")e.click=()=>{download=e.download;};return e;}};
 globalThis.confirm=()=>true;
 URL.createObjectURL=b=>{blob=b;return "blob:demo";};URL.revokeObjectURL=()=>{};
 await import("../app.mjs");
 assert.equal(ids.progress.textContent,"1/8");assert.ok(ids.paper.children.some(x=>x.textContent==="[Organización]"));
 form.fire("submit");assert.ok(ids.error.textContent);assert.equal(form.elements.organization.attributes["aria-invalid"],"true");assert.equal(blob,undefined);
 ids.sample.fire("click");assert.equal(ids.progress.textContent,"8/8");
 form.elements.template.value="donation";form.elements.template.fire("change");assert.equal(form.elements.subject.value,"Solicitud de aportes");
 form.elements.recipient.value="María & José <prueba>";form.elements.detail.value="Primera línea con ñ y á.\nSegunda línea con signos <x> & y.";form.fire("input");assert.ok(ids.paper.children.some(x=>x.textContent==="María & José <prueba>"));
 form.fire("submit");assert.equal(download,"solicitud-de-aportes.docx");assert.equal(blob.type,"application/vnd.openxmlformats-officedocument.wordprocessingml.document");
 const data=new Uint8Array(await blob.arrayBuffer());assert.equal(new DataView(data.buffer).getUint32(0,true),0x04034b50);assert.ok(new TextDecoder().decode(data).includes("María &amp; José &lt;prueba&gt;"));assert.match(ids.notice.textContent,/Documento preparado/);
 ids.clear.fire("click");assert.equal(ids.progress.textContent,"1/8");assert.equal(form.elements.organization.value,"");
});
