import fs from "node:fs";
const f=new URL("../index.html",import.meta.url);let s=fs.readFileSync(f,"utf8");
const rd=p=>fs.readFileSync(new URL(p,import.meta.url),"utf8").trim();
const put=(b,e,t)=>{const a=s.indexOf(b),z=s.indexOf(e)+e.length;if(a<0||z<e.length)throw new Error("marker "+b);s=s.slice(0,a)+t+s.slice(z)};
put("/*SPECTRAL-BEGIN*/","/*SPECTRAL-END*/",rd("../src/spectral.src.js"));
put("/*ENGINE-BEGIN*/","/*ENGINE-END*/",rd("../src/engine.src.js"));
put("/*DYES-BEGIN*/","/*DYES-END*/",rd("../src/dyes.generated.js"));
put("/*CATALOG-BEGIN*/","/*CATALOG-END*/",rd("../src/catalog.generated.js"));
fs.writeFileSync(f,s);console.log("embedded");
