import {sample,analyze,nextId,upsert,remove,parsePlan,serialize,csv} from "./engine.mjs";
const $=id=>document.getElementById(id);
const elem=(tag,text="",css="")=>{const e=document.createElement(tag);e.textContent=text;if(css)e.className=css;return e;};
const form=$("taskForm");let tasks=sample(),editing=null;
function renderEditor(t=null){
 editing=t?.id??null;form.elements.name.value=t?.name??"";form.elements.hours.value=t?.hours??4;
 $("editorTitle").textContent=t?"Editar "+t.id:"Añadir una tarea";$("save").textContent=t?"Guardar cambios":"Añadir tarea";$("cancel").hidden=!t;$("error").textContent="";
 $("dependencies").replaceChildren();
 const candidates=tasks.filter(x=>x.id!==editing);
 if(!candidates.length)$("dependencies").append(elem("p","Ninguna tarea previa disponible.","caption"));
 for(const x of candidates){
  const label=elem("label","","dep");const box=elem("input");box.type="checkbox";box.name="deps";box.value=x.id;box.checked=t?.deps.includes(x.id)??false;
  label.append(box,elem("span",x.id+" · "+x.name));$("dependencies").append(label);
 }
}
function button(label,fn,aria){const b=elem("button",label,"cell-btn");b.type="button";b.setAttribute("aria-label",aria);b.addEventListener("click",fn);return b;}
function render(){
 const a=analyze(tasks),set=(id,value)=>{$(id).textContent=value;};
 set("duration",a.total+" h");set("effort",a.effort+" h");set("critical",a.critical+" / "+tasks.length);
 $("empty").hidden=tasks.length>0;$("tableWrap").hidden=!tasks.length;$("csv").disabled=!tasks.length;$("rows").replaceChildren();
 for(const x of a.rows){
  const tr=elem("tr"),cell=elem("th");cell.scope="row";cell.append(elem("span",x.id,"id"),elem("strong",x.name,"task-name"),elem("small",x.deps.length?"↳ "+x.deps.join(", "):"Sin dependencias","muted"));
  const visual=elem("td"),track=elem("div","","track"),bar=elem("div","",x.critical?"bar critical":"bar normal");
  bar.style.left=(100*x.start/Math.max(a.total,1))+"%";bar.style.width=(100*x.hours/Math.max(a.total,1))+"%";track.setAttribute("aria-hidden","true");track.append(bar);visual.append(track);
  const range=elem("td",x.start+" → "+x.finish+" h","numeric"),slack=elem("td",x.critical?"0 h · crítica":x.slack+" h",x.critical?"critical-text":"numeric");
  const actions=elem("td","","actions");actions.append(button("Editar",()=>{renderEditor(tasks.find(t=>t.id===x.id));form.elements.name.focus();},"Editar "+x.name),button("Quitar",()=>{try{const next=remove(tasks,x.id);if(!confirm("¿Quitar "+x.name+"?"))return;tasks=next;renderEditor();render();set("status","Tarea eliminada.");}catch(e){set("status",e.message);}},"Quitar "+x.name));
  tr.append(cell,visual,range,slack,actions);$("rows").append(tr);
 }
}
form.addEventListener("submit",e=>{e.preventDefault();try{const task={id:editing??nextId(tasks),name:form.elements.name.value,hours:Number(form.elements.hours.value),deps:[...$("dependencies").querySelectorAll("input:checked")].map(e=>e.value)};tasks=upsert(tasks,task);$("status").textContent=editing?"Cambios guardados.":"Tarea añadida.";renderEditor();render();form.elements.name.focus();}catch(err){$("error").textContent=err.message;}});
$("cancel").addEventListener("click",()=>renderEditor());
$("clear").addEventListener("click",()=>{if(confirm("¿Vaciar el plan? Guarda tu JSON antes si lo necesitas.")){tasks=[];renderEditor();render();$("status").textContent="Plan vacío.";}}); 
$("sample").addEventListener("click",()=>{if(confirm("¿Cargar el ejemplo ficticio y reemplazar el plan actual?")){tasks=sample();renderEditor();render();$("status").textContent="Ejemplo ficticio cargado.";}});
function save(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=elem("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("download").addEventListener("click",()=>save("pathline-plan.json",serialize(tasks),"application/json"));
$("csv").addEventListener("click",()=>save("pathline-plan.csv",csv(tasks),"text/csv;charset=utf-8"));
$("import").addEventListener("change",async e=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;try{if(file.size>200000)throw new RangeError("El archivo supera 200 KB.");const data=parsePlan(await file.text());if(confirm("¿Reemplazar el plan por el archivo importado?")){tasks=data;renderEditor();render();$("status").textContent="Plan importado y validado.";}}catch(err){$("status").textContent=err.message+" El plan actual no cambió.";}});
renderEditor();render();
