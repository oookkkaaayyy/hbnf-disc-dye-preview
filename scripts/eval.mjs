// Before/after metrics for the engine. Run: node scripts/eval.mjs
import {load,lab} from "./harness.mjs";
const h=load(),DE=h.DE,star="#F4F2E8";
const hue=l=>Math.atan2(l[2],l[1])*57.2958;
const dh=(a,b)=>{let d=Math.abs(a-b)%360;return d>180?360-d:d};
const P=(b,n,s=1)=>DE.predict({baseHex:b,family:"star",items:[{name:n,s}]}).hex;
const out={};
let t=0,n=0;for(const [k,v] of Object.entries(h.opaqueTargets)){t+=DE.dEhex(P(star,k),v);n++}out.filmsMeasuredMean=+(t/n).toFixed(2);
const A=h.hbnfChampionPointAnchors,R={plate:.35,shoulder:.72,rim:.93};t=0;n=0;
for(const k of Object.keys(A.colors))for(const z of Object.keys(R)){t+=DE.dEhex(DE.predict({baseHex:A.surfaceBase,transHex:A.transmissionBase,family:"champion",zone:z,path:h.opticalPathAt(R[z]),items:[{name:k,s:1}]}).hex,A.colors[k][z]);n++}out.championAnchorsMean=+(t/n).toFixed(2);
out.championRimResidual=Object.fromEntries(Object.keys(A.colors).map(k=>[k,+DE.dEhex(DE.predict({baseHex:A.surfaceBase,transHex:A.transmissionBase,family:"champion",zone:"rim",path:h.opticalPathAt(R.rim),items:[{name:k,s:1}]}).hex,A.colors[k].rim).toFixed(1)]));
// UV365 hue error vs stated UV color
const uv=[];for(const [k,m] of Object.entries(h.META)){if(!m.uvColor||!DE.CAT[k])continue;const o=DE.uv365({baseHex:"#E7EFC9",family:"star",items:[{name:k,s:1}]});uv.push([k,dh(hue(lab(o)),hue(lab(m.uvColor))),DE.dEhex(o,m.uvColor)])}
out.uv365HueWithin30=`${uv.filter(u=>u[1]<30).length}/${uv.length}`;out.uv365MeanHueErrDeg=+(uv.reduce((a,u)=>a+u[1],0)/uv.length).toFixed(1);out.uv365MeanDE=+(uv.reduce((a,u)=>a+u[2],0)/uv.length).toFixed(1);
out.uvWorst=uv.sort((a,b)=>b[1]-a[1]).slice(0,4).map(u=>u[0]+" "+u[1].toFixed(0)+"deg");
// fluorescent dye brightness on dark vs white base (relative L*)
const fl=["UV Blast Green","Neon Key Lime","Neon Lemon Zest"].map(k=>lab(P("#2B2B2E",k))[0]/lab(P(star,k))[0]);out.fluorDarkOverWhiteL=fl.map(v=>+v.toFixed(2));
console.log(JSON.stringify(out,null,1));
