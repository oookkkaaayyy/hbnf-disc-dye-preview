import {load,dE} from "./harness.mjs";
const h=load();const p=h.profiles().find(x=>x.id==="innova_champion");
const A=h.hbnfChampionPointAnchors;const zones=[["plate",.35,.56],["shoulder",.72,.42],["rim",.93,.22]];
function pred(name,zone,r,w0,kS,kT,pw,fw=1){const w=Math.min(1,w0*fw);
 const l=h.dyes.find(d=>d[1]===name);const lay={name,hex:l[2],strength:100};
 const op=h.opticalProfileFor(lay),m=h.metaForDye(lay);
 const k=Math.min(1.25,p.uptake*m.factor);
 let out=h.SP.predictTranslucent(A.surfaceBase,A.transmissionBase,[{surface:op.surface,filter:op.filter,k}],{kS,kT:kT*op.density,path:Math.pow(h.opticalPathAt(r,p),pw),wT:w});
 if(zone==="rim")out=h.mixLinearHex(out,"#030405",.16);
 return out}
function score(names,kS,kT,pw,fw=1){let s=0,n=0;for(const nm of names)for(const [z,r,w] of zones){s+=dE(pred(nm,z,r,w,kS,kT,pw,fw),A.colors[nm][z]);n++}return s/n}
const all=["UV Blast Green","UV Blast Blaze Orange"];
function best(names){let b=[1e9];for(let kS=0;kS<=1.5;kS+=.1)for(let kT=.1;kT<=3;kT+=.2)for(const pw of [.2,.4,.7,1,1.4])for(const fw of [.6,.8,1,1.25,1.5,1.8]){const s=score(names,kS,kT,pw,fw);if(s<b[0])b=[s,kS,kT,pw,fw]}return b}
const b=best(all);console.log("fit all",b.map(v=>+v.toFixed(2)));
for(const nm of all){const other=all.filter(x=>x!==nm);const bb=best(other);console.log("train",other[0],bb.map(v=>+v.toFixed(2)),"-> test",nm,score([nm],bb[1],bb[2],bb[3],bb[4]).toFixed(2))}
for(const nm of all)for(const [z,r,w] of zones)console.log(nm,z,"target",A.colors[nm][z],"pred",pred(nm,z,r,w,b[1],b[2],b[3]),dE(pred(nm,z,r,w,b[1],b[2],b[3],b[4]),A.colors[nm][z]).toFixed(1));
// compare old model
const old=h.translucentPointPredict;
