import fs from "node:fs";
const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
const sp=fs.readFileSync(new URL("../src/spectral.src.js",import.meta.url),"utf8");
export function load(){
 const lines=html.split("\n");
 const a=lines.findIndex(l=>l.startsWith("const dyes = ["));
 const a2=lines.findIndex((l,i)=>i>a&&l.startsWith("];"));
 const b=lines.findIndex(l=>l.startsWith("function defaults(){"));
 const c=lines.findIndex(l=>l.startsWith("function confidenceForActive("));
 const body=[...lines.slice(a,a2+1),...lines.slice(b,c)].join("\n");
 const code=`"use strict";
 const $=id=>({value:id==="transmissionHex"?"#A6C5B5":"#38906F"});let layers=[],profiles=[],calibrationRecords=[],activeProfileId="";
 ${body}

 profiles=defaults();activeProfileId=profiles[0].id;
 return {DE,dyes,defaults,profiles:()=>profiles,setProfile:id=>{activeProfileId=id},opticalProfileFor,metaForDye,opaquePointPredict,translucentPointPredict,researchPredictPoint,opticalPathAt,opticalClassFor,hbnfChampionPointAnchors,transmissionTargets,opaqueTargets,dyeOpticalProfiles,SP,hexRgb,rgbHex,rgbToHsl,srgbToLinear,linearToSrgb,mixLinearHex,setLayers:l=>{layers=l},daylightSceneSet:s=>{daylightScene=s}};`;
 return new Function(code)();
}
export const lab=(hex)=>{const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(u=>u<=.04045?u/12.92:Math.pow((u+.055)/1.055,2.4));
 const X=(.4124*v[0]+.3576*v[1]+.1805*v[2])/.95047,Y=.2126*v[0]+.7152*v[1]+.0722*v[2],Z=(.0193*v[0]+.1192*v[1]+.9505*v[2])/1.08883;
 const f=t=>t>216/24389?Math.cbrt(t):(24389/27*t+16)/116;return[116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))]};
export const dE=(a,b)=>{const x=lab(a),y=lab(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
