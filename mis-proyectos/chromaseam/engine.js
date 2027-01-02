/* Chromaseam — deterministic, local color contrast calculations. */
(function(root){
"use strict";
const normalize = v => {
 if(typeof v !== "string") throw new TypeError("Escribe un color hexadecimal válido.");
 let s=v.trim().replace(/^#/,"");
 if(/^[0-9a-f]{3}$/i.test(s)) s=s.split("").map(c=>c+c).join("");
 if(!/^[0-9a-f]{6}$/i.test(s)) throw new RangeError("Usa #RGB o #RRGGBB, sin transparencia.");
 return "#"+s.toUpperCase();
};
function rgb(value){const s=normalize(value);return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16));}
function luminance(value){const [r,g,b]=rgb(value).map(v=>{const c=v/255;return c<=0.04045?c/12.92:((c+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;}
function contrast(a,b){const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function evaluate(fg,bg){const value=contrast(fg,bg);return {value,aaNormal:value>=4.5,aaaNormal:value>=7,aaLarge:value>=3,aaaLarge:value>=4.5};}
function bestMono(bg){const variants=["#000000","#FFFFFF"];return variants.map(color=>({color,value:contrast(color,bg)})).sort((a,b)=>b.value-a.value)[0];}
const sample=()=>({fg:"#21306B",bg:"#FCF6E9"});
function tokens(fg,bg){return ":root {\n  --text: "+normalize(fg)+";\n  --surface: "+normalize(bg)+";\n}\n";}
function parsePalette(text){
 if(typeof text!=="string"||text.length>10000)throw new RangeError("Máximo 10 KB de JSON.");
 let data;try{data=JSON.parse(text);}catch{throw new RangeError("JSON no válido.");}
 if(!data||data.version!==1||typeof data.fg!=="string"||typeof data.bg!=="string")throw new RangeError("Formato Chromaseam v1 requerido.");
 return {fg:normalize(data.fg),bg:normalize(data.bg)};
}
function serialize(fg,bg){return JSON.stringify({version:1,fg:normalize(fg),bg:normalize(bg)},null,2)+"\n";}
const api=Object.freeze({normalize,rgb,luminance,contrast,evaluate,bestMono,sample,tokens,parsePalette,serialize});
if(typeof module==="object"&&module.exports)module.exports=api;
else root.Chromaseam=api;
})(globalThis);
