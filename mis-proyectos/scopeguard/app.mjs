import {sample,validModel,deserialize,upsert,transition,removeRequest,queryRequests,cost,summarize,exportCsv} from './engine.mjs';
const KEY='scopeguard-demo-v1';
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
const caption=s=>s[0].toUpperCase()+s.slice(1);
const text=(tag,value,klass)=>{const e=document.createElement(tag);e.textContent=value;if(klass)e.className=klass;return e;};
function load(){try{return deserialize(localStorage.getItem(KEY))||sample();}catch{return sample();}}
let model=load(),filter='all',editing=null;
const settings=$('settings'),editor=$('editor'),form=$('requestForm');
function persist(){try{localStorage.setItem(KEY,JSON.stringify(model));$('saveStatus').textContent='Saved locally';}catch{$('saveStatus').textContent='Storage unavailable · export CSV';}}
function applySettings(){for(const k of ['project','baseBudget','baseHours','capacity','reserve'])settings.elements[k].value=model[k];}
function btn(label,klass,action){const b=text('button',label,klass);b.type='button';b.addEventListener('click',action);return b;}
function render(){
 const s=summarize(model),set=(id,v)=>{$(id).textContent=v;};
 set('committed',money(s.committedBudget));set('committedNote',s.increasePct===null?'Baseline + approved changes':'+'+s.increasePct+'% over original budget');
 set('pending',money(s.pending.cost));set('pendingNote',s.pending.count+' waiting for a decision');
 set('remaining',money(s.remainingReserve));$('remaining').classList.toggle('negative',s.remainingReserve<0);
 set('reserveNote',s.remainingReserve<0?'Approved changes exceed reserve':'Reserve minus approved impact');
 set('weeks',s.committedWeeks.toFixed(2)+' weeks');set('weeksNote',s.approved.hours+' extra approved hours');
 set('requestCount',model.requests.length+' requests');
 set('baseBar',money(model.baseBudget));set('approvedBar',money(s.approved.cost));set('pendingBar',money(s.pending.cost));
 const denom=Math.max(1,s.scenarioBudget);
 for(const [id,n] of [['baseMeter',model.baseBudget],['approvedMeter',s.approved.cost],['pendingMeter',s.pending.cost]])$(id).style.width=(Math.min(100,n/denom*100))+'%';
 set('scenarioBudget',money(s.scenarioBudget));
 set('scenarioTimeline',s.scenarioWeeks.toFixed(2)+' weeks if '+s.pending.hours+' pending hours are accepted.');
 set('scenarioNote',s.pending.cost?'Additional exposure: '+money(s.pending.cost)+'. This is a scenario, not a committed quote.':'No pending change requests.');
 const list=queryRequests(model,{status:filter,query:$('query').value,sort:$('sort').value});
 $('requests').replaceChildren();
 if(!list.length)$('requests').append(text('div','No matching requests. Try another filter or add a request.','empty'));
 for(const r of list){
  const row=text('article','','request'),left=text('div',''),right=text('div','');
  const head=text('div','','requestHead');head.append(text('span',r.id,'requestId'),text('span',caption(r.status),'pill '+r.status));
  left.append(head,text('h3',r.title));
  if(r.note)left.append(text('p',r.note));
  const meta=text('div','','requestMeta');meta.append(text('span',caption(r.kind)),text('span',r.hours+'h · '+money(r.rate)+'/h'),text('span',r.contingency+'% contingency'));left.append(meta);
  right.append(text('div',money(cost(r)),'requestCost'));
  const actions=text('div','','rowActions');
  if(r.status==='pending'){
   actions.append(btn('Approve','tiny approve',()=>{model=transition(model,r.id,'approved');persist();render();}),btn('Reject','tiny',()=>{model=transition(model,r.id,'rejected');persist();render();}));
  }else actions.append(btn('Reopen','tiny',()=>{model=transition(model,r.id,'pending');persist();render();}));
  actions.append(btn('Edit','tiny',()=>openEditor(r)));
  right.append(actions);row.append(left,right);$('requests').append(row);
 }
}
function newId(){let n=Math.max(0,...model.requests.map(r=>Number(r.id.match(/^CR-(\d+)$/)?.[1])||0))+1;return 'CR-'+String(n).padStart(3,'0');}
function openEditor(r){editing=r?.id||null;form.reset();$('formError').textContent='';$('editorTitle').textContent=r?'Edit change request':'New change request';$('remove').hidden=!r;if(r)for(const k of ['title','kind','status','hours','rate','contingency','note'])form.elements[k].value=r[k];updatePreview();editor.showModal();form.elements.title.focus();}
function readForm(){const get=k=>form.elements[k].value;return {id:editing||newId(),title:get('title'),kind:get('kind'),status:get('status'),hours:Number(get('hours')),rate:Number(get('rate')),contingency:Number(get('contingency')),note:get('note')};}
function updatePreview(){const r=readForm();try{$('previewCost').textContent=money(cost({...r,title:r.title.trim()||'Estimate'}));}catch{$('previewCost').textContent='—';}}
settings.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(settings), next={...model,project:String(f.get('project')).trim(),baseBudget:Number(f.get('baseBudget')),baseHours:Number(f.get('baseHours')),capacity:Number(f.get('capacity')),reserve:Number(f.get('reserve'))};if(validModel(next)){model=next;persist();render();}else $('saveStatus').textContent='Please review settings';});
$('add').addEventListener('click',()=>openEditor(null));
$('close').addEventListener('click',()=>editor.close());$('cancel').addEventListener('click',()=>editor.close());
form.addEventListener('input',updatePreview);
form.addEventListener('submit',e=>{e.preventDefault();try{model=upsert(model,readForm());persist();render();editor.close();}catch(err){$('formError').textContent=err.message;}});
$('remove').addEventListener('click',()=>{if(editing&&confirm('Remove this change request?')){model=removeRequest(model,editing);persist();render();editor.close();}});
$('query').addEventListener('input',render);$('sort').addEventListener('change',render);
for(const t of document.querySelectorAll('.tab'))t.addEventListener('click',()=>{filter=t.dataset.filter;for(const b of document.querySelectorAll('.tab')){const on=b===t;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}render();});
$('export').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([exportCsv(model)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='scopeguard-requests.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);});
$('reset').addEventListener('click',()=>{if(confirm('Replace current local workspace with fictional demo data? Export first if needed.')){model=sample();applySettings();persist();render();}});
applySettings();render();
