import {SAMPLE_INVOICES,SAMPLE_PAYMENTS,readRecords,reconcile,formatCents,reportCSV} from './engine.mjs';
const $=id=>document.getElementById(id);
const labels={matched:'Conciliado',ambiguous:'Ambiguo',unmatched:'Sin pago',unallocated:'Sin factura'};
let current=null, sampleMode=false;
const loadToken={invoices:0,payments:0};
function cancelReads(){loadToken.invoices++;loadToken.payments++;}
function setError(text){$('error').textContent=text;}
function clearResult(message='Empieza importando archivos o cargando el ejemplo.'){
 current=null;$('export').disabled=true;$('status').textContent=message;
 for(const id of ['matched','matched-total','pending','unallocated'])$(id).textContent='—';
 $('ratio').textContent='Facturas';
 $('rows').replaceChildren();const row=document.createElement('tr'), cell=document.createElement('td');cell.colSpan=5;cell.className='empty';cell.textContent='Sin resultados todavía.';row.append(cell);$('rows').append(row);
}
function invalidate(){sampleMode=false;clearResult('Datos modificados. Ejecuta una nueva conciliación.');setError('');}
function cell(row,text){const td=document.createElement('td');td.textContent=text;row.append(td);return td;}
function party(row,record){const td=cell(row,record?.reference||'—');if(record){const small=document.createElement('small');small.className='name';small.textContent=record.date+(record.name?' · '+record.name:'');td.append(small);}}
function render(){
 $('rows').replaceChildren();if(!current)return;
 const filter=$('filter').value, entries=current.entries.filter(e=>filter==='all'||e.status===filter);
 if(!entries.length){const row=document.createElement('tr');const td=cell(row,'No hay registros en este filtro.');td.className='empty';td.colSpan=5;$('rows').append(row);return;}
 for(const e of entries){const row=document.createElement('tr'),td=cell(row,'');const badge=document.createElement('span');badge.className='pill '+e.status;badge.textContent=labels[e.status];td.append(badge);party(row,e.invoice);party(row,e.payment);cell(row,formatCents((e.invoice||e.payment).cents));cell(row,e.reason);$('rows').append(row);}
}
function run(){
 try{
  const i=readRecords($('invoices').value,'invoice'),p=readRecords($('payments').value,'payment');
  current=reconcile(i,p,Number($('tolerance').value));const s=current.summary;
  $('status').textContent=(sampleMode?'Ejemplo ficticio · ':'')+s.invoices+' facturas / '+s.payments+' pagos · '+s.ambiguous+' filas ambiguas, '+s.unmatched+' facturas sin pago y '+s.unallocated+' pagos sin factura.';
  $('matched').textContent=String(s.matched);$('ratio').textContent='de '+s.invoices+' facturas';
  $('matched-total').textContent=formatCents(s.matchedCents);$('pending').textContent=formatCents(s.pendingCents);$('unallocated').textContent=formatCents(s.unallocatedCents);
  $('filter').value='all';$('export').disabled=false;setError('');render();
 }catch(e){clearResult('Revisa los datos de entrada.');setError(e.message);}
}
$('sample').addEventListener('click',()=>{cancelReads();$('invoices').value=SAMPLE_INVOICES;$('payments').value=SAMPLE_PAYMENTS;$('invoice-file').value='';$('payment-file').value='';$('tolerance').value='3';sampleMode=true;run();});
$('reset').addEventListener('click',()=>{cancelReads();for(const id of ['invoices','payments','invoice-file','payment-file'])$(id).value='';$('tolerance').value='3';$('filter').value='all';sampleMode=false;setError('');clearResult();});
$('run').addEventListener('click',run);$('filter').addEventListener('change',render);
for(const id of ['invoices','payments'])$(id).addEventListener('input',()=>{loadToken[id]++;invalidate();});
$('tolerance').addEventListener('change',()=>{clearResult('Tolerancia modificada. Conciliar de nuevo.');setError('');});
for(const [fileId,target] of [['invoice-file','invoices'],['payment-file','payments']]){
 $(fileId).addEventListener('change',async()=>{const f=$(fileId).files?.[0];if(!f)return;const token=++loadToken[target];$(target).value='';invalidate();try{if(f.size>1_000_000)throw Error('Máximo 1 MB por archivo.');const value=await f.text();if(token!==loadToken[target])return;$(target).value=value;invalidate();}catch(e){if(token!==loadToken[target])return;invalidate();setError(e.message);}});
}
$('export').addEventListener('click',()=>{if(!current)return;const blob=new Blob([reportCSV(current.entries)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ledgermatch-revision.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
clearResult();
