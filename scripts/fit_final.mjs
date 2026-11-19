import {fit,score} from "./fit2.mjs";
const all=["UV Blast Green","UV Blast Blaze Orange"];let best=[1e9];
for(let i=0;i<10;i++){const r=fit(all,2500);if(r[0]<best[0])best=r}
console.log(best[0].toFixed(2),JSON.stringify(best[1].map(v=>+v.toFixed(3))));
