/** A dependency-aware project planner. Durations are abstract elapsed hours, not working calendars. */
export const MAX_TASKS=60;
const text=v=>typeof v==="string"?v.trim():"";
export function sample(){return [
 {id:"T-001",name:"Auditar requisitos",hours:4,deps:[]},
 {id:"T-002",name:"Redactar contenido",hours:5,deps:[]},
 {id:"T-003",name:"Diseñar interfaz",hours:8,deps:["T-001"]},
 {id:"T-004",name:"Implementar página",hours:12,deps:["T-002","T-003"]},
 {id:"T-005",name:"Revisar accesibilidad",hours:6,deps:["T-004"]},
 {id:"T-006",name:"Preparar publicación",hours:2,deps:["T-005"]},
 {id:"T-007",name:"Redactar guía de entrega",hours:3,deps:["T-002"]}
];}
export function validate(tasks){
 if(!Array.isArray(tasks)||tasks.length>MAX_TASKS)throw new RangeError("Se admiten hasta "+MAX_TASKS+" tareas.");
 const seen=new Set();
 for(const t of tasks){
  if(!t||!/^T-\d{3,6}$/.test(t.id)||typeof t.id!=="string"||seen.has(t.id))throw new RangeError("Identificador inválido o duplicado.");
  seen.add(t.id);
  if(!text(t.name)||t.name.length>90)throw new RangeError("Cada nombre debe tener entre 1 y 90 caracteres.");
  if(!Number.isInteger(t.hours)||t.hours<1||t.hours>200)throw new RangeError("Cada duración debe ser de 1 a 200 horas enteras.");
  if(!Array.isArray(t.deps)||new Set(t.deps).size!==t.deps.length)throw new RangeError("Dependencias inválidas o repetidas.");
 }
 for(const t of tasks)if(t.deps.some(d=>!seen.has(d)||d===t.id))throw new RangeError("Una dependencia no existe o apunta a sí misma.");
 return tasks;
}
export function analyze(tasks){
 validate(tasks);
 const map=new Map(tasks.map(t=>[t.id,t])),succ=new Map(tasks.map(t=>[t.id,[]])),degree=new Map(tasks.map(t=>[t.id,t.deps.length]));
 for(const t of tasks)for(const d of t.deps)succ.get(d).push(t.id);
 const q=tasks.filter(t=>!t.deps.length).map(t=>t.id),order=[];
 for(let i=0;i<q.length;i++){
  const id=q[i];order.push(id);
  for(const n of succ.get(id)){degree.set(n,degree.get(n)-1);if(degree.get(n)===0)q.push(n);}
 }
 if(order.length!==tasks.length)throw new RangeError("Hay una dependencia circular. Una tarea no puede esperar indirectamente por sí misma.");
 const rows=new Map();
 for(const id of order){const t=map.get(id),start=Math.max(0,...t.deps.map(d=>rows.get(d).finish));rows.set(id,{...t,start,finish:start+t.hours});}
 const total=Math.max(0,...Array.from(rows.values(),x=>x.finish));
 for(const id of [...order].reverse()){
  const r=rows.get(id),next=succ.get(id),lateFinish=next.length?Math.min(...next.map(x=>rows.get(x).lateStart)):total;
  Object.assign(r,{lateFinish,lateStart:lateFinish-r.hours,slack:lateFinish-r.finish,critical:lateFinish===r.finish});
 }
 const sorted=order.map(id=>rows.get(id)).sort((a,b)=>a.start-b.start);
 return {total,effort:tasks.reduce((n,t)=>n+t.hours,0),critical:sorted.filter(t=>t.critical).length,rows:sorted};
}
export function nextId(tasks){const used=new Set(tasks.map(t=>t.id));for(let n=1;n<=999999;n++){const id="T-"+String(n).padStart(3,"0");if(!used.has(id))return id;}throw new RangeError("No hay más IDs disponibles.");}
export function upsert(tasks,task){
 const clean={id:task.id,name:text(task.name),hours:task.hours,deps:[...task.deps]};
 const found=tasks.some(t=>t.id===clean.id);
 const out=found?tasks.map(t=>t.id===clean.id?clean:t):[...tasks,clean];analyze(out);return out;
}
export function remove(tasks,id){
 if(!tasks.some(t=>t.id===id))throw new RangeError("La tarea no existe.");
 const users=tasks.filter(t=>t.deps.includes(id));
 if(users.length)throw new RangeError("Quita primero esta dependencia de: "+users.map(t=>t.name).join(", ")+".");
 return tasks.filter(t=>t.id!==id);
}
export function parsePlan(content){
 if(typeof content!=="string"||content.length>200000)throw new RangeError("El archivo supera el límite o no es texto.");
 let object;try{object=JSON.parse(content);}catch{throw new RangeError("El archivo no contiene JSON válido.");}
 if(!object||object.version!==1||!Array.isArray(object.tasks))throw new RangeError("Selecciona un archivo Pathline v1.");
 analyze(object.tasks);return object.tasks.map(t=>({id:t.id,name:text(t.name),hours:t.hours,deps:[...t.deps]}));
}
export const serialize=tasks=>{analyze(tasks);return JSON.stringify({version:1,tasks},null,2);};
export function csvCell(v){let s=String(v??"");if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
export function csv(tasks){
 return [["ID","Tarea","Horas","Depende de","Inicio h","Fin h","Holgura h","Crítica"],...analyze(tasks).rows.map(r=>[r.id,r.name,r.hours,r.deps.join("; "),r.start,r.finish,r.slack,r.critical?"Sí":"No"])].map(row=>row.map(csvCell).join(",")).join("\r\n");
}
