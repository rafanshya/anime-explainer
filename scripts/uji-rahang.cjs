// Measure the illustrated outline before hair, shadow, or roll are applied.
const assert=require('node:assert/strict')
const sample=require('./bidang.cjs')
function width(sk,y){
 const q=sk.outline,xs=[]
 for(let i=1;i<q.length;i++){
   const [x0,y0]=q[i-1].slice(-2),[x1,y1,x2,y2,x3,y3]=q[i]
   if(y<Math.min(y0,y3)||y>=Math.max(y0,y3))continue
   const evalAt=(t,a,b,c,d)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
   let lo=0,hi=1
   for(let k=0;k<20;k++){
     const t=(lo+hi)*.5
     if((evalAt(t,y0,y1,y2,y3)<y)===(y3>y0))lo=t
     else hi=t
   }
   xs.push(evalAt(.5*(lo+hi),x0,x1,x2,x3))
 }
 assert(xs.length===2,'Expected two intersections of jaw')
 return Math.abs(xs[1]-xs[0])
}
function metrics(yaw,pitch=0){
 const sk=sample(false,yaw*Math.PI/180,{pitch:pitch*Math.PI/180})
 const cheek=width(sk,sk.eye(-1).y),jaw=width(sk,sk.yM)
 const chin=width(sk,sk.yC*.76+sk.yM*.24)
 return {cheek,jaw,chin,taper:jaw/cheek}
}
module.exports=metrics
// These ranges describe this drawing of Jinshi, not a general face rule.
if(require.main===module){
 let count=0,largest=0
 for(const pitch of [-12,-6,0,6,12]){
   let prev
   for(let i=0;i<=360;i++){
     const yaw=i/4,{cheek,jaw,chin,taper}=metrics(yaw,pitch)
     assert(chin>0&&chin<jaw&&jaw<cheek,'Invalid jaw at '+yaw+' pitch '+pitch)
     if(pitch===0)assert(taper>=.57&&taper<=.66,'Check mouth-level width at '+yaw+' degrees')
     if(prev!==undefined)largest=Math.max(largest,Math.abs(taper-prev))
     prev=taper
     count++
   }
 }
 assert(largest<.004,'Discontinuity in jaw width')
 console.log('Jaw profile',count,'poses, max width ratio step',largest.toFixed(6))
}
