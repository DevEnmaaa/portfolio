import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
class Element{
 constructor(tag='div'){this.tag=tag;this.value='';this.children=[];this.textContent='';this.disabled=false;this.listeners={};this.files=[];}
 addEventListener(type,fn){this.listeners[type]=fn;}append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this.children=nodes;}
 async fire(type){return this.listeners[type]?.({target:this});}click(){this.clicked=true;return this.listeners.click?.({target:this});}
}
test('actual entry module: example, filters, edit validation, import, reset and CSV export (simulated DOM)',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);
 const dom=Object.fromEntries(ids.map(id=>[id,new Element()]));dom.tolerance.value='3';dom.filter.value='all';
 const created=[];globalThis.document={getElementById:id=>dom[id],createElement:tag=>{const el=new Element(tag);created.push(el);return el;}};
 let downloaded;const create=URL.createObjectURL,revoke=URL.revokeObjectURL;
 URL.createObjectURL=blob=>{downloaded=blob;return 'blob:demo';};URL.revokeObjectURL=()=>{};
 try{
 await import('../app.mjs');assert.equal(dom.export.disabled,true);assert.equal(dom.rows.children.length,1);
 dom.sample.click();assert.equal(dom.matched.textContent,'2');assert.equal(dom['matched-total'].textContent,'2050.00');assert.equal(dom.pending.textContent,'1620.00');assert.equal(dom.unallocated.textContent,'1780.00');assert.match(dom.status.textContent,/Ejemplo ficticio/);assert.equal(dom.rows.children.length,10);
 dom.filter.value='ambiguous';await dom.filter.fire('change');assert.equal(dom.rows.children.length,3);
 dom.filter.value='matched';await dom.filter.fire('change');assert.equal(dom.rows.children.length,2);
 dom.export.click();assert.ok(downloaded instanceof Blob);assert.match(await downloaded.text(),/"matched","INV-101"/);assert.equal(created.find(x=>x.tag==='a').download,'ledgermatch-revision.csv');assert.equal(created.find(x=>x.tag==='a').clicked,true);
 dom.invoices.value='bad';await dom.invoices.fire('input');assert.equal(dom.export.disabled,true);dom.run.click();assert.match(dom.error.textContent,/Falta columna/);
 dom.sample.click();dom.tolerance.value='0';await dom.tolerance.fire('change');assert.equal(dom.export.disabled,true);dom.run.click();assert.equal(dom.matched.textContent,'2');assert.equal(dom['matched-total'].textContent,'1250.00');
 dom.reset.click();assert.equal(dom.invoices.value,'');assert.equal(dom.payments.value,'');assert.equal(dom.error.textContent,'');assert.equal(dom.export.disabled,true);
 dom['invoice-file'].files=[{size:12,text:async()=> 'reference,date,amount\nA,2026-12-01,5'}];await dom['invoice-file'].fire('change');assert.match(dom.invoices.value,/A,2026/);
 dom['payment-file'].files=[{size:10,text:async()=> 'reference,date,amount\nA,2026-12-01,5'}];await dom['payment-file'].fire('change');dom.run.click();assert.equal(dom.matched.textContent,'1');
 dom['payment-file'].files=[{size:1000001,text:async()=>{throw Error('should not read');}}];await dom['payment-file'].fire('change');assert.match(dom.error.textContent,/Máximo/);assert.equal(dom.export.disabled,true);
 let resolveRead;dom['invoice-file'].files=[{size:10,text:()=>new Promise(r=>{resolveRead=r;})}];const pendingRead=dom['invoice-file'].fire('change');dom.reset.click();resolveRead('reference,date,amount\nLATE,2026-12-01,10');await pendingRead;assert.equal(dom.invoices.value,'');
 }finally{URL.createObjectURL=create;URL.revokeObjectURL=revoke;delete globalThis.document;}
});
