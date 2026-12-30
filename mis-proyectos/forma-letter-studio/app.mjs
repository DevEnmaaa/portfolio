import {blank,sample,templates,validate,compose,createDocx,filename,clean} from "./engine.mjs";
const $=id=>document.getElementById(id);
const form=$("letter"), required=["organization","recipient","city","date","subject","detail","signer","template"];
const read=()=>Object.fromEntries(new FormData(form));
function set(model){for(const [key,value] of Object.entries(model))form.elements[key].value=value;render();}
function render(){
 const m=read(),errors=validate(m),n=required.filter(k=>!errors[k]).length;
 $("progress").textContent=n+"/"+required.length;$("meter").value=n;
 $("counter").textContent=m.detail.length+" / 1800";
 $("paper").replaceChildren(...compose(m).map(({role,text})=>{const p=document.createElement("p");p.className=role;p.textContent=text;return p;}));
 for(const key of required) form.elements[key].removeAttribute("aria-invalid");
 $("error").textContent="";$("notice").textContent="";
}
$("letter").addEventListener("input",render);
form.elements.template.addEventListener("change",()=>{form.elements.subject.value=templates[form.elements.template.value].subject;render();});
$("sample").addEventListener("click",()=>{if(Object.values(read()).some(v=>clean(v)&&v!=="request")&&!confirm("¿Reemplazar el contenido por un ejemplo ficticio?"))return;set(sample(form.elements.template.value));});
$("clear").addEventListener("click",()=>{if(confirm("¿Limpiar la carta actual?")){set(blank());form.elements.organization.focus();}});
form.addEventListener("submit",e=>{e.preventDefault();const m=read(),errors=validate(m);if(Object.keys(errors).length){Object.keys(errors).forEach(k=>form.elements[k].setAttribute("aria-invalid","true"));$("error").textContent="Revisa: "+Object.entries(errors).map(([k,v])=>k+" — "+v).join(" ");form.elements[Object.keys(errors)[0]].focus();return;}try{
 const data=createDocx(m),url=URL.createObjectURL(new Blob([data],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}));
 const a=document.createElement("a");a.href=url;a.download=filename(m);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $("notice").textContent="Documento preparado para descargar. Ábrelo en Word o LibreOffice para editarlo.";
 }catch(err){$("error").textContent="No se pudo generar el documento. Revisa los datos e inténtalo de nuevo.";}
});
set(blank());