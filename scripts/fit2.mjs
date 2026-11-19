import {load,dE} from "./harness.mjs";
const h=load();const p=h.profiles().find(x=>x.id==="innova_champion");
const A=h.hbnfChampionPointAnchors;const ZR={plate:.35,shoulder:.72,rim:.93};
const B=[[0,2],[.05,4],[.1,1.5],[.05,1],[.05,1],[.05,1],[.6,2.5]]; // kS,kT,pw,wPlate,wShoulder,wRim,gT
export function pred(name,zone,P,base=A.surfaceBase,trans=A.transmissionBase,pp=p){
 const l=h.dyes.find(d=>d[1]===name);const lay={name,hex:l[2],strength:100};
 const op=h.opticalProfileFor(lay),m=h.metaForDye(lay);const k=Math.min(1.25,pp.uptake*m.factor);
 const w={plate:P[3],shoulder:P[4],rim:P[5]}[zone];
 const items=[{surface:op.surface,filter:op.filter,k}];
 const As=h.SP.absorb(items,"surface"),At=h.SP.absorb(items,"filter");
 const R=h.SP.apply(h.SP.spec(base),As,P[0]),T=h.SP.apply(h.SP.spec(trans),At,P[1]*op.density*Math.pow(h.opticalPathAt(ZR[zone],pp),P[2])).map(v=>Math.min(1,v*P[6]));
 let out=h.SP.specHex(R.map((v,i)=>v*(1-w)+T[i]*w));
 if(zone==="rim")out=h.mixLinearHex(out,"#030405",.16);return out}
export function score(names,P){let s=0,n=0;for(const nm of names)for(const z of ["plate","shoulder","rim"]){s+=dE(pred(nm,z,P),A.colors[nm][z]);n++}return s/n}
function rnd(a,b){return a+Math.random()*(b-a)}
export function fit(names,iters=6000,seed=1){let best=null,bs=1e9;
 for(let i=0;i<iters;i++){const P=B.map(([a,b])=>rnd(a,b));const s=score(names,P);if(s<bs){bs=s;best=P}}
 let step=.25;for(let r=0;r<4000;r++){const P=best.map((v,i)=>Math.min(B[i][1],Math.max(B[i][0],v+(Math.random()-.5)*step*(B[i][1]-B[i][0]))));const s=score(names,P);if(s<bs){bs=s;best=P}if(r%1000===999)step/=2}
 return [bs,best]}
if(process.argv[1].endsWith("fit2.mjs")){
 const all=["UV Blast Green","UV Blast Blaze Orange"];
 const [s,P]=fit(all);console.log("all",s.toFixed(2),P.map(v=>+v.toFixed(3)));
 for(const nm of all){const o=all.filter(x=>x!==nm);const [s2,P2]=fit(o);console.log("train",o[0],s2.toFixed(2),"test",nm,score([nm],P2).toFixed(2))}
 for(const nm of all)for(const z of ["plate","shoulder","rim"])console.log(nm,z,A.colors[nm][z],pred(nm,z,P),dE(pred(nm,z,P),A.colors[nm][z]).toFixed(1));
}
