"use strict";
(()=>{
const E=globalThis.Chromaseam,$=id=>document.getElementById(id);
let palette=E.sample();
const actual=()=>({fg:E.normalize($("fgHex").value),bg:E.normalize($("bgHex").value)});
function render(){
 const {fg,bg}=palette,r=E.evaluate(fg,bg),best=E.bestMono(bg);
 $("fgHex").value=fg;$("bgHex").value=bg;$("fgColor").value=fg.toLowerCase();$("bgColor").value=bg.toLowerCase();
 $("ratio").textContent=r.value.toFixed(2)+":1";
 $("fill").style.width=100*(r.value-1)/20+"%";
 for(const key of ["aaNormal","aaaNormal","aaLarge","aaaLarge"]){$(key).textContent=r[key]?"Cumple":"No cumple";$(key).className=r[key]?"pass":"fail";}
 $("preview").style.color=fg;$("preview").style.backgroundColor=bg;
 $("suggestion").textContent=best.color+" · "+best.value.toFixed(2)+":1. Mejor entre negro y blanco.";
 $("code").textContent=E.tokens(fg,bg);$("error").textContent="";
}
function apply(next){
 try{palette={fg:E.normalize(next.fg),bg:E.normalize(next.bg)};render();$("status").textContent="";return true;}
 catch(e){$("error").textContent=e.message;return false;}
}
function update(){
 try{return apply(actual());}catch(e){$("error").textContent=e.message;return false;}
}
$("paletteForm").addEventListener("submit",e=>{e.preventDefault();update();});
$("fgColor").addEventListener("input",e=>{$("fgHex").value=e.target.value;update();});
$("bgColor").addEventListener("input",e=>{$("bgHex").value=e.target.value;update();});
$("swap").addEventListener("click",()=>{if(update())apply({fg:palette.bg,bg:palette.fg});});
$("paper").addEventListener("click",()=>apply(E.sample()));
$("mint").addEventListener("click",()=>apply({fg:"#173C34",bg:"#D9F5E8"}));
$("low").addEventListener("click",()=>apply({fg:"#A6AAA8",bg:"#E7E8E3"}));
$("useMono").addEventListener("click",()=>{if(update())apply({...palette,fg:E.bestMono(palette.bg).color});});
function save(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $("status").textContent="Archivo generado: "+name;
}
$("cssDownload").addEventListener("click",()=>{if(update())save("chromaseam.css",E.tokens(palette.fg,palette.bg),"text/css");});
$("jsonDownload").addEventListener("click",()=>{if(update())save("chromaseam.json",E.serialize(palette.fg,palette.bg),"application/json");});
$("import").addEventListener("change",async e=>{
 const file=e.target.files?.[0];e.target.value="";if(!file)return;
 try{if(file.size>10000)throw new Error("El archivo supera 10 KB.");const next=E.parsePalette(await file.text());apply(next);$("status").textContent="Combinación importada.";}
 catch(err){$("status").textContent=err.message+" No se modificó la última combinación válida.";}
});
render();
})();
