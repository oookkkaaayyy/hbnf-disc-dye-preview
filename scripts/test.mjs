import {load,lab} from "./harness.mjs";
const h=load(),DE=h.DE;let fail=0,pass=0;
const ok=(c,m)=>{if(c){pass++}else{fail++;console.error("FAIL",m)}};
const de2=(a,b)=>DE.dEhex(a,b);
const star="#F4F2E8",champ="#DCE8E1";
const it=(...a)=>a.map(([name,s])=>({name,s}));
const P=(base,items,fam="star",o={})=>DE.predict({baseHex:base,transHex:o.trans,family:fam,scene:o.scene||"outdoor",zone:o.zone||"plate",path:o.path??.5,items},o.opt||{});
const hsl=hex=>{const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let H=0;if(d){H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;H*=60;if(H<0)H+=360}return[H,d?d/(1-Math.abs(2*l-1)):0,l]};
const Ls=hex=>lab(hex)[0],Cs=hex=>Math.hypot(lab(hex)[1],lab(hex)[2]);
// catalog coverage
for(const d of h.dyes){if(!d[3]&&!DE.CAT[d[1]])ok(false,"catalog missing "+d[1])}
// 1 measured Star film targets
let s=0,n=0;for(const [nm,t] of Object.entries(h.opaqueTargets)){const e=de2(P(star,it([nm,1])).hex,t);s+=e;n++;ok(e<8,`film ${nm} dE2000 ${e.toFixed(1)}`)}
ok(s/n<.5,"film mean dE2000 "+(s/n).toFixed(2));
// 2 Champion anchors
{const A=h.hbnfChampionPointAnchors,R={plate:.35,shoulder:.72,rim:.93};let t=0,c=0;
 for(const nm of Object.keys(A.colors))for(const z of["plate","shoulder","rim"]){const e=de2(P(A.surfaceBase,it([nm,1]),"champion",{trans:A.transmissionBase,zone:z,path:h.opticalPathAt(R[z])}).hex,A.colors[nm][z]);t+=e;c++}
 ok(t/c<4.5,"champion anchors mean dE2000 "+(t/c).toFixed(2));
 const rimO=P(A.surfaceBase,it(["UV Blast Blaze Orange",1]),"champion",{trans:A.transmissionBase,zone:"rim",path:h.opticalPathAt(.93)}).hex;ok(de2(rimO,A.colors["UV Blast Blaze Orange"].rim)<6,"blaze orange rim hue/depth "+rimO);const g=parseInt(rimO.slice(3,5),16);ok(g<30,"blaze orange rim has almost no green "+rimO)}
// 3 documented lessons
const bl=P(star,it(["iDye Poly Blue",1],["ProChem Neon Key Lime",1])).hex;ok(hsl(bl)[0]>110&&hsl(bl)[0]<220&&hsl(bl)[1]>.2,"blue+lime reads green-cyan "+bl);
const mud=P(star,it(["iDye Poly Blue",1],["ProChem Neon Hot Orange",1])).hex;ok(Ls(mud)<38,"blue+orange dark "+mud);
const mud2=P("#E47B35",it(["ProChem Neon Royal Purple",1],["iDye Poly Blue",1])).hex;ok(Ls(mud2)<32&&Cs(mud2)<60,"colored base + purple + blue dark "+mud2);
const pk=P(star,it(["ProChem Neon Cerise Pink",1],["ProChem Fluorescent Pink",1])).hex;ok(hsl(pk)[1]>.4,"pinks stay vivid "+pk);
const dark=P("#EF822F",it(["iDye Poly Onyx",1]),"champion").hex;ok(Ls(dark)<20,"onyx on orange near black "+dark);
const gp=P("#A5D98C",it(["Hot Pink UV Blast",1])).hex;ok(hsl(gp)[0]>290||hsl(gp)[0]<30,"pink overtakes light green "+gp);
const yp=P(star,it(["Chartreuse / Yellow",1],["ProChem Fluorescent Pink",1])).hex,yy=P(star,it(["Chartreuse / Yellow",1])).hex;ok(Cs(yp)<Cs(yy)+1||Ls(yp)<Ls(yy),"yellow+pink dingier than chartreuse");
// 4 physics invariants over the whole catalog and families
const hexOk=x=>/^#[0-9A-F]{6}$/.test(x);let bad=0,mono=0,cmp=0;
for(const d of h.dyes){if(d[3])continue;for(const fam of["star","champion"]){for(const z of["plate","rim"]){const a=P(fam==="star"?star:champ,it([d[1],.4]),fam,{zone:z,path:z==="rim"?1.2:.5}).hex,b=P(fam==="star"?star:champ,it([d[1],1]),fam,{zone:z,path:z==="rim"?1.2:.5}).hex;
 if(!hexOk(a)||!hexOk(b))bad++;if(Ls(b)>Ls(a)+3&&!/Lemon|Yellow|Dandelion|Sun|Butter|Chartreuse|Key Lime|Green|Lime/.test(d[1])){mono++;console.error("non monotonic",d[1],fam,z,a,b)}}}
 // competition: two copies of the same dye must not exceed single full-strength darkness by much
 const one=P(star,it([d[1],1])).hex,two=P(star,it([d[1],.5],[d[1],.5])).hex;if(de2(one,two)>6){cmp++;console.error("split dye inconsistent",d[1],one,two)}}
ok(bad===0,"bounded outputs "+bad);ok(mono===0,"monotonic strength "+mono);ok(cmp===0,"dye split consistency "+cmp);
// 5 uncertainty
{const r=P(star,it(["iDye Poly Blue",.7],["UV Blast Blaze Orange",.5]),"star",{opt:{mc:40}});ok(r.spread>.5&&r.spread<25,"uncertainty spread "+r.spread);
 const m=P(star,it(["UV Blast Blaze Orange",1]),"star",{opt:{mc:40}}),u=P(star,it(["Fern",1]),"star",{opt:{mc:40}});ok(m.spread<u.spread+1,"measured dye no wider than estimated dye "+m.spread.toFixed(1)+" "+u.spread.toFixed(1))}
// 6 glow and UV
{const sp=d=>({baseHex:"#E7EFC9",family:"star",items:it([d,1])});
 const g0=DE.glow({items:[]}).rel,gr=DE.glow(sp("UV Blast Red")).rel,gl=DE.glow(sp("ProChem Neon Lemon Zest")).rel;
 ok(g0>.99&&gr<.12&&gl>gr*3,`glow filtering undyed ${g0.toFixed(2)} red ${gr.toFixed(2)} lemon ${gl.toFixed(2)}`);
 ok(Ls(DE.uv365(sp("UV Blast Green")))>Ls(DE.uv365(sp("iDye Poly Onyx")))+20,"uv365 fluorescent dye brighter than onyx")}
// 7 recipe inversion
{const truth=P(star,it(["UV Blast Blaze Orange",.8],["iDye Poly Crimson",.3])).hex;
 const rc=DE.recipe(truth,star,"star",["UV Blast Blaze Orange","iDye Poly Crimson","iDye Poly Blue","UV Blast Green","ProChem Neon Hot Orange"],{top:3,maxDyes:2});
 ok(rc[0].dE<2.5,"recipe recovers a known mixture dE "+rc[0].dE.toFixed(2));
 const all=h.dyes.filter(d=>!d[3]).map(d=>d[1]);const big=DE.recipe("#2A8FD6",star,"star",[...new Set(all)],{top:3,maxDyes:2});ok(big[0].dE<12,"recipe for blue from full catalog dE "+big[0].dE.toFixed(1)+" via "+big[0].items.map(i=>i.name).join("+"))}
// 8 fluorescence backing and UV365 priors (2026 model update)
{const L=(b,n)=>Ls(P(b,it([n,1])).hex);
 for(const n of["UV Blast Green","ProChem Neon Lemon Zest"])ok(L("#2B2B2E",n)/L(star,n)<.75,"fluorescent dye dimmer on dark base "+n);
 ok(de2(P(star,it(["iDye Poly Blue",1])).hex,h.opaqueTargets["iDye Poly Blue"])<8,"white-base film unchanged by backing model");
 const hu=hex=>hsl(hex)[0];
 ok(hu(DE.uv365({baseHex:"#E7EFC9",family:"star",items:it(["Hot Pink UV Blast",1])}))>290||hu(DE.uv365({baseHex:"#E7EFC9",family:"star",items:it(["Hot Pink UV Blast",1])}))<20,"hot pink glows pink-red under UV365");
 ok(Ls(DE.uv365({baseHex:"#E7EFC9",family:"star",items:it(["Flo Red UV Blast",1])}))>25,"red dye glows visibly under UV365");
 for(const [k,e] of Object.entries(DE.CAT))if(e.phi>0&&!e.uvem&&!e.uvAbs)ok(false,"uv prior missing "+k);
 for(const d of h.dyes)if(!d[3]&&DE.CAT[d[1]]&&DE.CAT[d[1]].est===undefined)ok(false,"provenance missing "+d[1])}
// 9 illuminants, UV scene, foil substrate, baths, plastics (2026-11 v11 update)
{const L2=(n,il,b="#F4F2E8")=>{DE.setIllum(il);const x=Ls(P(b,it([n,1])).hex);DE.setIllum("D65");return x};
 const fe=(il,n)=>{DE.setIllum(il);const its=it([n,1]),f=DE.fluor(its,DE.tauOf(its,1),{});DE.setIllum("D65");return f.reduce((x,y)=>x+y,0)};
 ok(fe("A","ProChem Neon Lemon Zest")<fe("D65","ProChem Neon Lemon Zest"),"violet-blue excited dye glows less under incandescent "+fe("A","ProChem Neon Lemon Zest").toFixed(2)+" "+fe("D65","ProChem Neon Lemon Zest").toFixed(2));
 ok(fe("LED","ProChem Neon Lemon Zest")<fe("D65","ProChem Neon Lemon Zest"),"and under warm LED");
 ok(fe("A","UV Blast Green")<=fe("D65","UV Blast Green"),"green dye not brighter under incandescent");
 DE.setIllum("A");const w=DE.predict({baseHex:star,family:"star",items:[]}).hex;DE.setIllum("D65");ok(de2(w,star)<2,"white balanced white under A "+w);
 const u0=DE.uvScene({baseHex:star,items:[]}),ug=DE.uvScene({baseHex:star,items:it(["UV Blast Green",1])}),ub=DE.uvScene({baseHex:star,items:it(["iDye Poly Blue",1])});
 const hv=hsl(u0)[0];ok(hv>240&&hv<290,"undyed disc violet under UV365 "+u0);ok(Ls(ug)>Ls(u0)+30,"fluorescent dye lit under UV365");ok(Ls(ub)<Ls(u0)+1,"non-fluorescent blue dye not lit under UV365");
 // foil: dye over silver is a clear saturated tint (Beer-Lambert), over white Star it is milder in lightness drop
 const fs_=DE.predict({baseHex:"#FCFAF5",family:"star",metal:true,items:it(["iDye Poly Blue",1])}).hex;ok(Cs(fs_)>20&&Ls(fs_)<45,"blue over silver foil "+fs_);
 const gold=DE.predict({baseHex:"#FFE29B",family:"star",metal:true,items:it(["iDye Poly Blue",.05])}).hex,sil=DE.predict({baseHex:"#FCFAF5",family:"star",metal:true,items:it(["iDye Poly Blue",.05])}).hex;ok(hsl(gold)[0]<hsl(sil)[0]-5,"blue over gold shifts toward green vs silver "+gold+" "+sil);
 // separate baths add loads, one bath competes
 const one=DE.predict({baseHex:star,family:"star",items:[{name:"iDye Poly Blue",s:1},{name:"UV Blast Red",s:1}]}).hex,two=DE.predict({baseHex:star,family:"star",items:[{name:"iDye Poly Blue",s:1,b:0},{name:"UV Blast Red",s:1,b:1}]}).hex;ok(Ls(two)<=Ls(one)+.01,"separate baths no lighter than one competing bath");
 ok(DE.plasticOf("dx").up<DE.plasticOf("star").up&&DE.PLASTICS.champion.fam==="champion","plastic table");
 const ev=DE.predict({baseHex:"#2B2B2E",plastic:"dx",items:it(["iDye Poly Onyx",1])}).evidence;ok(ev.includes("dark base")&&ev.includes("low-uptake plastic"),"evidence flags "+ev);
 // concentration response sublinear: K/S exponent between 0.35 and 1.0 over a 4x range
 const ks=s_=>{const r=hexLab=>0;const l=P(star,it(["iDye Poly Crimson",s_])).hex;const y=lab(l)[0];const Y=Math.pow((y+16)/116,3);return (1-Y)*(1-Y)/(2*Math.max(Y,.005))};
 const ex=Math.log(ks(1)/ks(.25))/Math.log(4);ok(ex>.35&&ex<1.1,"K/S concentration exponent "+ex.toFixed(2))}
console.log(`tests: ${pass} passed, ${fail} failed`);process.exit(fail?1:0);
