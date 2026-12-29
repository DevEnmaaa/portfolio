/** Pure scope impact model. No network, dependencies or real client data. */
export const STATUS = Object.freeze(['pending','approved','rejected']);
export const KINDS = Object.freeze(['feature','design','integration','content','maintenance']);
const finite=(n,min,max) => typeof n==='number' && Number.isFinite(n) && n>=min && n<=max;
const round = n => Math.round((n+Number.EPSILON)*100)/100;
const clean = (s,max) => typeof s==='string' ? s.trim().slice(0,max) : '';
const ids = a => new Set(a).size===a.length;
export const SAMPLE = Object.freeze({
  version:1, project:'Northline Studio · Web refresh', baseBudget:1800, baseHours:60, capacity:20, reserve:350,
  requests:[
    {id:'CR-001',title:'Booking confirmation flow',kind:'integration',hours:5,rate:35,contingency:10,status:'approved',note:'Adds a confirmation screen and error states.'},
    {id:'CR-002',title:'Additional service page',kind:'content',hours:3,rate:30,contingency:0,status:'approved',note:'One extra responsive page.'},
    {id:'CR-003',title:'Client review dashboard',kind:'feature',hours:12,rate:40,contingency:15,status:'pending',note:'Estimate includes empty and loading states.'},
    {id:'CR-004',title:'Custom micro-animations',kind:'design',hours:6,rate:35,contingency:20,status:'pending',note:'Alternative direction for two sections.'},
    {id:'CR-005',title:'Live payment integration',kind:'integration',hours:10,rate:40,contingency:25,status:'rejected',note:'Excluded from initial milestone.'}
  ]
});
export function sample(){return JSON.parse(JSON.stringify(SAMPLE));}
export function validRequest(r){
  return !!r && /^[A-Za-z0-9_-]{1,60}$/.test(r.id) && typeof r.title==='string' && r.title.trim().length>=1 && r.title.length<=100 &&
    KINDS.includes(r.kind) && STATUS.includes(r.status) &&
    finite(r.hours,.25,1000) && finite(r.rate,0,100000) && finite(r.contingency,0,100) &&
    typeof r.note==='string' && r.note.length<=500;
}
export function validModel(m){
  return !!m && m.version===1 && typeof m.project==='string' && m.project.trim().length>0 && m.project.length<=100 &&
    finite(m.baseBudget,0,1e9)&&finite(m.baseHours,0,1e5)&&finite(m.capacity,.25,1000)&&finite(m.reserve,0,1e9)&&
    Array.isArray(m.requests)&&m.requests.length<=1000&&m.requests.every(validRequest)&&ids(m.requests.map(r=>r.id));
}
export function normalizeRequest(r){
  const item={id:clean(r.id,60),title:clean(r.title,100),kind:r.kind,hours: Number(r.hours),rate:Number(r.rate),contingency:Number(r.contingency),status:r.status,note:clean(r.note,500)};
  if (!validRequest(item)) throw new RangeError('Enter a title, valid category, hours, rate and contingency.');
  return item;
}
export function cost(r){
  if(!validRequest(r))throw new RangeError('Invalid request');
  return round(r.hours*r.rate*(1+r.contingency/100));
}
export function summarize(m){
  if(!validModel(m))throw new RangeError('Invalid project');
  const summary={approved:{count:0,cost:0,hours:0},pending:{count:0,cost:0,hours:0},rejected:{count:0,cost:0,hours:0}};
  for(const r of m.requests){const a=summary[r.status];a.count++;a.cost=round(a.cost+cost(r));a.hours=round(a.hours+r.hours);}
  return {...summary,
    committedBudget:round(m.baseBudget+summary.approved.cost),
    scenarioBudget:round(m.baseBudget+summary.approved.cost+summary.pending.cost),
    remainingReserve:round(m.reserve-summary.approved.cost),
    committedWeeks:round((m.baseHours+summary.approved.hours)/m.capacity),
    scenarioWeeks:round((m.baseHours+summary.approved.hours+summary.pending.hours)/m.capacity),
    increasePct:m.baseBudget?round(summary.approved.cost/m.baseBudget*100):null
  };
}
export function upsert(m,r){
  if(!validModel(m))throw new RangeError('Invalid project');
  const item=normalizeRequest(r), next={...m,requests:m.requests.map(x=>({...x}))}, at=next.requests.findIndex(x=>x.id===item.id);
  if(at===-1)next.requests.push(item);else next.requests[at]=item;
  if(!validModel(next))throw new RangeError('Too many requests');
  return next;
}
export function transition(m,id,status){
  if(!STATUS.includes(status))throw new RangeError('Invalid status');
  const r=m.requests.find(x=>x.id===id);
  if(!r)throw new RangeError('Unknown request');
  return upsert(m,{...r,status});
}
export function removeRequest(m,id){
  if(!validModel(m))throw new RangeError('Invalid project');
  return {...m,requests:m.requests.filter(r=>r.id!==id)};
}
export function queryRequests(m,{status='all',query='',sort='recent'}={}){
  const q=String(query).trim().toLocaleLowerCase();
  const arr=m.requests.filter(r=>(status==='all'||r.status===status)&&(!q||[r.title,r.note,r.kind,r.id].some(v=>v.toLocaleLowerCase().includes(q))));
  if(sort==='cost')arr.sort((a,b)=>cost(b)-cost(a));
  else if(sort==='hours')arr.sort((a,b)=>b.hours-a.hours);
  else arr.reverse();
  return arr;
}
// CSV formula-injection mitigation: protect cells starting with formula operators.
export function csvCell(v){
  let s=String(v??'');
  if(/^[\t\r\n ]*[=+\-@]/.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
}
export function exportCsv(m){
  if(!validModel(m))throw new RangeError('Invalid project');
  return [
    ['ID','Request','Category','Status','Hours','Hourly rate USD','Contingency percent','Impact USD','Notes'],
    ...m.requests.map(r=>[r.id,r.title,r.kind,r.status,r.hours,r.rate,r.contingency,cost(r),r.note])
  ].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
export function deserialize(text){
  try{const v=JSON.parse(text);if(validModel(v))return v;}catch{}
  return null;
}
