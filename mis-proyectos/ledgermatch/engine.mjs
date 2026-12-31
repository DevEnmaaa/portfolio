/** LedgerMatch · deterministic, local-only CSV reconciliation. */
export const SAMPLE_INVOICES = `reference,date,amount,name
INV-101,2026-12-10,1250.00,Taller Norte (Demo)
INV-102,2026-12-12,800.00,Café Aurora (Demo)
INV-103,2026-12-14,450.00,Estudio Delta (Demo)
INV-104,2026-12-15,700.00,Librería Río (Demo)
INV-105,2026-12-16,320.00,Tienda Alba (Demo)
INV-106,2026-12-18,150.00,Cliente ficticio (Demo)`;
export const SAMPLE_PAYMENTS = `reference,date,amount,name
INV-101,2026-12-11,1250.00,Transferencia demo
INV-102,2026-12-12,800.00,Transferencia demo
INV-103,2026-12-14,450.00,Transferencia demo A
INV-103,2026-12-15,450.00,Transferencia demo B
INV-104,2026-12-15,600.00,Importe diferente demo
INV-999,2026-12-18,280.00,Sin referencia válida demo`;

const MAX_BYTES=1_000_000, MAX_ROWS=2000;
export function parseCSV(input){
 if(typeof input!=='string'||new TextEncoder().encode(input).length>MAX_BYTES) throw Error('CSV inválido o superior a 1 MB.');
 input=input.replace(/^\uFEFF/,'');
 const rows=[]; let row=[],field='',quoted=false,closed=false;
 function add(){row.push(field);field='';closed=false;if(row.length>40)throw Error('Demasiadas columnas.');}
 function end(){add();if(row.some(x=>x.trim()!==''))rows.push(row);row=[];if(rows.length>MAX_ROWS+1)throw Error('Máximo 2,000 registros por archivo.');}
 for(let i=0;i<input.length;i++){
  const c=input[i];
  if(quoted){if(c==='"'){if(input[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
  if(c===',' ){add();continue;}
  if(c==='\n'||c==='\r'){if(c==='\r'&&input[i+1]==='\n')i++;end();continue;}
  if(closed)throw Error('Texto inesperado después de comillas CSV.');
  if(c==='"'){if(field!=='')throw Error('Comillas CSV inesperadas.');quoted=true;continue;}
  field+=c;
 }
 if(quoted)throw Error('Comillas CSV sin cerrar.');
 if(row.length||field.length||closed)end();
 return rows;
}
export function parseAmount(value){
 const s=String(value).trim(),m=/^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(s);
 if(!m)throw Error('Importe inválido: usa 1234.56 sin símbolo ni separador de miles.');
 const cents=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
 if(cents<=0||!Number.isSafeInteger(cents))throw Error('Importe debe ser positivo.');
 return cents;
}
export function dayNumber(value){
 const s=String(value).trim(),m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
 if(!m||+m[1]<1900||+m[1]>2100)throw Error('Fecha inválida: usa AAAA-MM-DD.');
 const d=new Date(s+'T00:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw Error('Fecha de calendario inválida.');
 return d.getTime()/86400000;
}
export function readRecords(input,kind){
 const rows=parseCSV(input);if(!rows.length)throw Error('CSV vacío.');
 const headers=rows.shift().map(v=>v.trim().toLowerCase()),idx=Object.fromEntries(headers.map((v,i)=>[v,i]));
 if(new Set(headers).size!==headers.length)throw Error('Cabeceras duplicadas.');
 for(const key of ['reference','date','amount'])if(!(key in idx))throw Error('Falta columna '+key+'.');
 if(!rows.length)throw Error('No hay registros en el archivo.');
 return rows.map((row,i)=>{
  try{
   if(row.length!==headers.length)throw Error('Cantidad incorrecta de columnas.');
   const reference=row[idx.reference].trim(), date=row[idx.date].trim(),name=idx.name===undefined?'':row[idx.name].trim();
   if(!reference||reference.length>100||name.length>200)throw Error('Referencia vacía o demasiado larga; nombre máximo 200 caracteres.');
   return {id:kind+'-'+(i+1),reference, key:reference.normalize('NFKC').toUpperCase(),date,day:dayNumber(date),cents:parseAmount(row[idx.amount]),name};
  }catch(e){throw Error('Registro '+(i+1)+': '+e.message);}
 });
}
function index(records){const map=new Map();for(const r of records){const key=JSON.stringify([r.key,r.cents]);if(!map.has(key))map.set(key,[]);map.get(key).push(r);}return map;}
export function reconcile(invoices,payments,tolerance=3){
 if(!Number.isInteger(tolerance)||tolerance<0||tolerance>30)throw Error('Tolerancia: entero entre 0 y 30 días.');
 const im=index(invoices),pm=index(payments),edges=new Map(),reverse=new Map();
 function candidate(record,lookup){
  const pool=lookup.get(JSON.stringify([record.key,record.cents]))||[];
  let count=0,first=null;
  for(const other of pool)if(Math.abs(record.day-other.day)<=tolerance){if(!count)first=other;count++;}
  return {count,first};
 }
 for(const i of invoices)edges.set(i.id,candidate(i,pm));
 for(const p of payments)reverse.set(p.id,candidate(p,im));
 const used=new Set(),entries=[];
 for(const i of invoices){
  const {count,first:p}=edges.get(i.id);
  if(count===1&&reverse.get(p.id).count===1){used.add(p.id);entries.push({status:'matched',invoice:i,payment:p,reason:'Referencia, importe y fecha compatibles; pareja única.'});}
  else if(count){entries.push({status:'ambiguous',invoice:i,payment:null,reason:count>1?count+' pagos compatibles. Revisión manual.':'El mismo pago coincide con varias facturas.'});}
  else entries.push({status:'unmatched',invoice:i,payment:null,reason:'Sin pago exacto dentro de la tolerancia.'});
 }
 for(const p of payments)if(!used.has(p.id))entries.push({status:reverse.get(p.id).count?'ambiguous':'unallocated',invoice:null,payment:p,reason:reverse.get(p.id).count?'Pago compatible, pero no hay pareja única.':'Pago sin factura compatible.'});
 const sum=records=>records.reduce((n,r)=>n+r.cents,0);
 const matched=entries.filter(x=>x.status==='matched'),matchedCents=sum(matched.map(x=>x.invoice));
 return {entries,summary:{invoices:invoices.length,payments:payments.length,matched:matched.length,ambiguous:entries.filter(x=>x.status==='ambiguous').length,unmatched:entries.filter(x=>x.status==='unmatched').length,unallocated:entries.filter(x=>x.status==='unallocated').length,invoiceTotal:sum(invoices),paymentTotal:sum(payments),matchedCents,pendingCents:sum(invoices)-matchedCents,unallocatedCents:sum(payments)-matchedCents}};
}
export function formatCents(cents){return (cents/100).toFixed(2);}
const safeCell=value=>{let s=String(value??'');if(/^[\s]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
export function reportCSV(entries){
 const lines=[['status','invoice_reference','invoice_date','invoice_amount','invoice_name','payment_reference','payment_date','payment_amount','payment_name','reason']];
 for(const e of entries){let i=e.invoice,p=e.payment;lines.push([e.status,i?.reference,i?.date,i?formatCents(i.cents):'',i?.name,p?.reference,p?.date,p?formatCents(p.cents):'',p?.name,e.reason]);}
 return '\uFEFF'+lines.map(r=>r.map(safeCell).join(',')).join('\r\n')+'\r\n';
}
