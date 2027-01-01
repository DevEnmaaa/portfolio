import test from "node:test";import assert from "node:assert/strict";
class E{constructor(tag="div"){this.tag=tag;this.children=[];this.handlers={};this.style={};this.textContent="";this.value="";}append(...children){this.children.push(...children);}replaceChildren(...children){this.children=children;}setAttribute(){}addEventListener(name,fn){this.handlers[name]=fn;}fire(name,e={preventDefault(){}}){return this.handlers[name]?.(e);}querySelectorAll(){return this.children.flatMap(x=>x.children).filter(x=>x.tag==="input"&&x.checked);}focus(){this.focused=true;}remove(){}}
test("actual entry module edits task, checks dependencies, exports/imports and resets",async()=>{
 const ids=Object.fromEntries("taskForm editorTitle save cancel error dependencies duration effort critical empty tableWrap csv rows status clear sample download import".split(" ").map(id=>[id,new E()]));
 const form=ids.taskForm;form.elements={name:new E("input"),hours:new E("input")};let blob,download;globalThis.document={getElementById:id=>ids[id],body:new E(),createElement:tag=>{let e=new E(tag);if(tag==="a")e.click=()=>{download=e.download;};return e;}};
 globalThis.confirm=()=>true;URL.createObjectURL=b=>{blob=b;return "blob:demo";};URL.revokeObjectURL=()=>{};
 await import("../app.mjs");assert.equal(ids.duration.textContent,"32 h");assert.equal(ids.rows.children.length,7);
 form.elements.name.value="Entrega final";form.elements.hours.value="2";ids.dependencies.children.find(x=>x.children[0]?.value==="T-006").children[0].checked=true;form.fire("submit");
 assert.equal(ids.duration.textContent,"34 h");assert.equal(ids.rows.children.length,8);
 const first=ids.rows.children.find(r=>r.children[0].children[0].textContent==="T-001");
 first.children[4].children[0].fire("click");assert.equal(ids.editorTitle.textContent,"Editar T-001");
 ids.dependencies.children.find(x=>x.children[0]?.value==="T-008").children[0].checked=true;form.fire("submit");assert.match(ids.error.textContent,/circular/);assert.equal(ids.duration.textContent,"34 h");
 ids.cancel.fire("click");assert.equal(ids.editorTitle.textContent,"Añadir una tarea");
 ids.download.fire("click");assert.equal(download,"pathline-plan.json");const json=await blob.text();assert.equal(JSON.parse(json).tasks.length,8);
 ids.csv.fire("click");assert.equal(download,"pathline-plan.csv");assert.match(await blob.text(),/Entrega final/);
 ids.clear.fire("click");assert.equal(ids.duration.textContent,"0 h");assert.equal(ids.empty.hidden,false);
 await ids.import.fire("change",{target:{files:[{size:json.length,text:async()=>json}],value:"a.json"}});assert.equal(ids.duration.textContent,"34 h");assert.equal(ids.rows.children.length,8);
 await ids.import.fire("change",{target:{files:[{size:3,text:async()=>"{?"}],value:"bad.json"}});assert.match(ids.status.textContent,/no cambió/);assert.equal(ids.duration.textContent,"34 h");
});
