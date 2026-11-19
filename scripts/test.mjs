import {load,dE,lab} from "./harness.mjs";
const h=load();let fail=0,pass=0;
const ok=(c,m)=>{if(c){pass++}else{fail++;console.error("FAIL",m)}};
const P=id=>h.profiles().find(p=>p.id===id);
const L=n=>{const d=h.dyes.find(x=>x[1]===n);if(!d)throw new Error("missing dye "+n);return{name:n,hex:d[2],strength:100}};
const star=P("innova_star"),champ=P("innova_champion");
const hsl=hex=>h.rgbToHsl(h.hexRgb(hex));
const Lstar=hex=>lab(hex)[0];
// 1 spectral round trip for the whole catalog
let worst=0;for(const d of h.dyes){const a=h.SP.hexLin(d[2]),b=h.SP.hexLin(h.SP.specHex(h.SP.spec(d[2])));worst=Math.max(worst,...a.map((v,i)=>Math.abs(v-b[i])))}
ok(worst<.02,"spectral round trip worst "+worst.toFixed(4));
// 2 opaque targets reproduced on Star white (CIEDE2000)
const DE=h.DE;const de2=(a,b)=>DE.dEhex(a,b);
for(const [n,t] of Object.entries(h.opaqueTargets)){const o=h.opaquePointPredict(star.base,[L(n)],star,.3);ok(de2(o,t)<7,`opaque target ${n}: ${o} vs ${t} dE2000 ${de2(o,t).toFixed(1)}`)}
// 3 Champion anchors through the engine
{let s=0,n=0;const A=h.hbnfChampionPointAnchors,R={plate:.35,shoulder:.72,rim:.93};
 for(const nm of Object.keys(A.colors))for(const z of["plate","shoulder","rim"]){const pr=DE.predict({baseHex:A.surfaceBase,transHex:A.transmissionBase,family:"champion",scene:"outdoor",zone:z,path:h.opticalPathAt(R[z],{translucency:78}),items:[{name:nm,s:1}]});s+=de2(pr.hex,A.colors[nm][z]);n++}
 ok(s/n<7,"champion anchors mean dE2000 "+(s/n).toFixed(2))}
// 3b uncertainty and recipe inversion
{const pr=DE.predict({baseHex:star.base,family:"star",items:[{name:"iDye Poly Blue",s:.7},{name:"UV Blast Blaze Orange",s:.5}]},{mc:40});ok(pr.spread>0.5&&pr.spread<25,"uncertainty spread "+pr.spread);
 const truth=DE.predict({baseHex:star.base,family:"star",items:[{name:"UV Blast Blaze Orange",s:.8},{name:"iDye Poly Crimson",s:.3}]}).hex;
 const rc=DE.recipe(truth,star.base,"star",["UV Blast Blaze Orange","iDye Poly Crimson","iDye Poly Blue","UV Blast Green","ProChem Neon Hot Orange"],{top:3,maxDyes:2});
 ok(rc[0].dE<2.5,"recipe recovers a known mixture dE "+rc[0].dE.toFixed(2)+" via "+rc[0].items.map(i=>i.name+":"+i.s.toFixed(2)).join("+"))}
// 4 documented lessons
const mix=(base,names,p,r=.3)=>h.opaquePointPredict(base,names.map(L),p,r);
const bl=mix(star.base,["iDye Poly Blue","ProChem Neon Key Lime"],star);ok(hsl(bl)[0]>110&&hsl(bl)[0]<220&&hsl(bl)[1]>.25,"blue+lime should read green-cyan "+bl);
const mud=mix(star.base,["iDye Poly Blue","ProChem Neon Hot Orange"],star);ok(Lstar(mud)<35,"blue+orange should be dark "+mud);
const mud2=mix("#E47B35",["ProChem Neon Royal Purple","iDye Poly Blue"],star);ok(Lstar(mud2)<30&&Math.hypot(lab(mud2)[1],lab(mud2)[2])<45,"colored base + purple + blue should collapse dark "+mud2);
const pk=mix(star.base,["ProChem Neon Cerise Pink","ProChem Fluorescent Pink"],star);ok(hsl(pk)[1]>.45,"star pinks should stay vivid "+pk);
const gp=mix("#A5D98C",["Hot Pink UV Blast"],P("innova_gstar"));ok(hsl(gp)[0]>300||hsl(gp)[0]<25,"pink should overtake light green gstar "+gp);
const dark=mix("#EF822F",["iDye Poly Onyx"],champ);ok(Lstar(dark)<15,"onyx on orange should be near black "+dark);
const cy=h.opaquePointPredict(P("innova_color_glow_champion").base,[L("Chartreuse / Yellow")],P("innova_color_glow_champion"),.3);
const cyp=h.opaquePointPredict(P("innova_color_glow_champion").base,[L("Chartreuse / Yellow"),L("ProChem Fluorescent Pink")],P("innova_color_glow_champion"),.3);
ok(hsl(cyp)[1]<hsl(cy)[1]+.0001||Lstar(cyp)<Lstar(cy),"yellow+pink should be dingier than chartreuse alone");
// 5 monotonic and bounded across the catalog and all profiles
const hexOk=x=>/^#[0-9A-F]{6}$/.test(x);let bad=0,mono=0;
for(const p of h.profiles()){h.setProfile(p.id);for(const d of h.dyes){const l=L(d[1]);
  for(const r of [0,.4,.7,.95]){for(const sc of ["outdoor","surface","backlit"]){h.daylightSceneSet(sc);const o=h.researchPredictPoint(p.base,[l],"daylight",p,r,0);if(!hexOk(o)){bad++;console.error("bad output",p.id,d[1],r,sc,o)}}}
  const a=h.opaquePointPredict(p.base,[{...l,strength:40}],star,.3),b=h.opaquePointPredict(p.base,[{...l,strength:100}],star,.3);
  if(!(l.name.toLowerCase().includes("clear"))&&Lstar(b)>Lstar(a)+1.5){mono++;console.error("non monotonic",d[1],a,b)}}}
ok(bad===0,"bounded outputs "+bad);ok(mono===0,"monotonic strength "+mono);
console.log(`tests: ${pass} passed, ${fail} failed`);process.exit(fail?1:0);
