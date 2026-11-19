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
// 2 opaque targets reproduced on Star white
for(const [n,t] of Object.entries(h.opaqueTargets)){const o=h.opaquePointPredict(star.base,[L(n)],star,.3);ok(dE(o,t)<5,`opaque target ${n}: ${o} vs ${t} dE ${dE(o,t).toFixed(1)}`)}
// 3 Champion anchors via the generic (non-anchored) path
const al={"UV Blast Green":"Zed Green","UV Blast Blaze Orange":"Zed Orange"};
for(const [k,v] of Object.entries(al)){h.dyeOpticalProfiles[v]=h.dyeOpticalProfiles[k]}
h.setProfile("innova_champion");let s=0,n=0;const R={plate:.35,shoulder:.72,rim:.93};
for(const nm of Object.keys(al)){const l=L(nm);for(const z of ["plate","shoulder","rim"]){const o=h.translucentPointPredict(h.hbnfChampionPointAnchors.surfaceBase,[{name:al[nm],hex:l.hex,strength:100}],"outdoor",champ,R[z]);s+=dE(o,h.hbnfChampionPointAnchors.colors[nm][z]);n++}}
ok(s/n<12,"champion generic path mean dE "+(s/n).toFixed(1));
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
