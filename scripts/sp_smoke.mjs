import fs from "node:fs";
const src=fs.readFileSync(new URL("../src/spectral.src.js",import.meta.url),"utf8");
const SP=new Function(src+";return SP")();
const hexes=["#FFFFFF","#808080","#F4F2E8","#FF0000","#00FF00","#0000FF","#FFFF00","#FF00FF","#00FFFF","#F15B16","#7EE600","#DF1026","#14206E","#8C1630","#080808","#38906F","#A6C5B5","#FF2AAE","#42FF00"];
let worst=0;
for(const h of hexes){const s=SP.spec(h);const o=SP.specHex(s);const a=SP.hexLin(h),b=SP.hexLin(o);const e=Math.max(...a.map((v,i)=>Math.abs(v-b[i])));worst=Math.max(worst,e);console.log(h,o,e.toFixed(4))}
console.log("worst",worst.toFixed(4));
