/** Local, dependency-free letter composition and Office Open XML export. */
export const templates = Object.freeze({
 request: { label: "Solicitud formal", subject: "Solicitud de colaboración", intro: "Por medio de la presente, solicitamos su colaboración para apoyar la iniciativa descrita a continuación." },
 donation: { label: "Solicitud de donación", subject: "Solicitud de aportes", intro: "Nos dirigimos a ustedes para solicitar un aporte voluntario destinado a la actividad descrita a continuación." },
 confirmation: { label: "Confirmación de entrega", subject: "Confirmación de recepción", intro: "Mediante esta comunicación dejamos constancia de la recepción indicada a continuación." }
});
export const limits = { organization: 160, recipient: 140, address: 180, city: 80, subject: 160, detail: 1800, signer: 140, position: 120 };
export const blank = () => ({ template: "request", organization:"", recipient:"", address:"", city:"", date:"", subject:"", detail:"", signer:"", position:"" });
export function sample(template="request") {
 if(!Object.hasOwn(templates,template)) throw new RangeError("Plantilla desconocida.");
 return {template, organization:"Asociación Horizonte (ficticia)", recipient:"Comité de apoyo de Villa Aurora (ficticio)", address:"Calle Ejemplo 123, Villa Aurora", city:"Villa Aurora", date:"2026-12-30", subject:templates[template].subject,
 detail: template==="confirmation" ? "Confirmamos la recepción de 25 cuadernos para el taller comunitario de demostración. Esta información es ficticia." : "Deseamos realizar un taller comunitario de lectura para 25 participantes. Agradeceríamos su apoyo con materiales de lectura y útiles. Esta información es ficticia.",
 signer:"María Ejemplo", position:"Coordinación del programa ficticio"};
}
export function clean(x) {
 return typeof x==="string" ? x.replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "").replace(/\r\n?/g,"\n").trim() : "";
}
export function validDate(s) {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s) || s.slice(0,4)<"1900" || s.slice(0,4)>"2100") return false;
 const d=new Date(s+"T00:00:00Z"); return Number.isFinite(d.valueOf()) && d.toISOString().slice(0,10)===s;
}
export function validate(model) {
 const errors={};
 if(!Object.hasOwn(templates,model?.template)) errors.template="Selecciona una plantilla.";
 for(const [k,max] of Object.entries(limits)){
  const v=clean(model?.[k]);
  if(!["address","position"].includes(k)&&!v) errors[k]="Completa este campo.";
  else if(v.length>max) errors[k]="Máximo "+max+" caracteres.";
 }
 if(!validDate(model?.date??"")) errors.date="Elige una fecha válida entre 1900 y 2100.";
 return errors;
}
const safe = (v,p) => clean(v) || p;
export function compose(m) {
 const template=Object.hasOwn(templates,m.template)?templates[m.template]:templates.request;
 const date=validDate(m.date)?new Intl.DateTimeFormat("es-DO",{dateStyle:"long",timeZone:"UTC"}).format(new Date(m.date+"T00:00:00Z")):"[fecha]";
 return [
  {role:"brand",text:safe(m.organization,"[Organización]")},
  {role:"date",text:safe(m.city,"[Ciudad]")+", "+date},
  {role:"recipient",text:safe(m.recipient,"[Destinatario]")},
  ...(clean(m.address)?[{role:"address",text:clean(m.address)}]:[]),
  {role:"subject",text:"Asunto: "+safe(m.subject,"[Asunto]")},
  {role:"body",text:"Estimados señores:"},
  {role:"body",text:template.intro},
  ...safe(m.detail,"[Detalle de la comunicación]").split(/\n/).map(text=>({role:"body",text})),
  {role:"body",text:"Agradecemos su atención."},
  {role:"body",text:"Atentamente,"},
  {role:"signer",text:safe(m.signer,"[Nombre de quien firma]")},
  ...(clean(m.position)?[{role:"position",text:clean(m.position)}]:[])
 ];
}
export const xml = v=>clean(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
const wrap = (s,content) => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+s+content;
const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
export function documentXml(m) {
 const errors=validate(m); if(Object.keys(errors).length) throw new RangeError("Completa los campos requeridos antes de exportar.");
 const ps=compose(m).map(({role,text})=>{
  const strong=["brand","recipient","subject","signer"].includes(role);
  const size=role==="brand"?32:24;
  const color=role==="brand"?"193449":"222831";
  const align=role==="date"?'<w:jc w:val="right"/>':"";
  const after=role==="brand"?240:role==="address"||role==="recipient"||role==="signer"?60:role==="subject"?260:160;
  const runs=text.split("\n").map((t,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(t)+'</w:t>').join("");
  return '<w:p><w:pPr><w:spacing w:after="'+after+'" w:line="320" w:lineRule="auto"/>'+align+'</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>'+ (strong?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/></w:rPr>'+runs+'</w:r></w:p>';
 }).join("");
 return wrap('<w:document xmlns:w="'+ns+'"><w:body>',ps+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>');
}
const encoder = new TextEncoder();
const crcTable=Uint32Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xEDB88320:0);return x>>>0;});
export function crc32(bytes) {let c=0xffffffff;for(const b of bytes)c=(c>>>8)^crcTable[(c^b)&255];return (c^0xffffffff)>>>0;}
const bytes=(length)=>new Uint8Array(length);
const u16=(a,o,n)=>new DataView(a.buffer).setUint16(o,n,true);
const u32=(a,o,n)=>new DataView(a.buffer).setUint32(o,n>>>0,true);
const add=(parts)=>{const output=bytes(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){output.set(p,at);at+=p.length;}return output;};
export function zipStore(entries){
 const local=[],central=[]; let offset=0;
 for(const [name,content] of Object.entries(entries)){
  const n=encoder.encode(name), data=encoder.encode(content), crc=crc32(data);
  const l=bytes(30);u32(l,0,0x04034b50);u16(l,4,20);u16(l,6,0x800);u16(l,12,33);u32(l,14,crc);u32(l,18,data.length);u32(l,22,data.length);u16(l,26,n.length);
  local.push(l,n,data);
  const c=bytes(46);u32(c,0,0x02014b50);u16(c,4,20);u16(c,6,20);u16(c,8,0x800);u16(c,14,33);u32(c,16,crc);u32(c,20,data.length);u32(c,24,data.length);u16(c,28,n.length);u32(c,42,offset);central.push(c,n);
  offset+=l.length+n.length+data.length;
 }
 const cd=add(central),end=bytes(22),count=Object.keys(entries).length;u32(end,0,0x06054b50);u16(end,8,count);u16(end,10,count);u32(end,12,cd.length);u32(end,16,offset);
 return add([...local,cd,end]);
}
export function createDocx(m) {
 return zipStore({
  "[Content_Types].xml":wrap('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">','<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
  "_rels/.rels":wrap('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">','<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
  "word/document.xml":documentXml(m)
 });
}
export function filename(model) {return (clean(model.subject).normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,65)||"carta")+".docx";}
