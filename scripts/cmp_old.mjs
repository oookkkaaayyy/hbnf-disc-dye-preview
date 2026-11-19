import {load,dE} from "./harness.mjs";
import {fit,score,pred} from "./fit2.mjs";
const h=load();const p=h.profiles().find(x=>x.id==="innova_champion");setP();
function setP(){h.setProfile("innova_champion")}
const A=h.hbnfChampionPointAnchors;const R={plate:.35,shoulder:.72,rim:.93};
const al={"UV Blast Green":"Zed Green","UV Blast Blaze Orange":"Zed Orange"};
for(const [k,v] of Object.entries(al))h.dyeOpticalProfiles[v]=h.dyeOpticalProfiles[k];
let sOld=0,n=0;
for(const nm of Object.keys(al)){const l=h.dyes.find(d=>d[1]===nm);for(const z of ["plate","shoulder","rim"]){
 const o=h.translucentPointPredict(A.surfaceBase,[{name:al[nm],hex:l[2],strength:100}],"outdoor",p,R[z]);const e=dE(o,A.colors[nm][z]);sOld+=e;n++;console.log("old",nm,z,o,A.colors[nm][z],e.toFixed(1))}}
console.log("old mean dE",(sOld/n).toFixed(2));
const all=Object.keys(al);let best=[1e9];for(let i=0;i<3;i++){const r=fit(all,3000);if(r[0]<best[0])best=r}
console.log("new fit mean dE",best[0].toFixed(2),JSON.stringify(best[1].map(v=>+v.toFixed(3))));
