// Tests tuned to the long-faced illustrated rig. Run with Node 20+.
// Compare unclipped geometry, including the frames between the key poses.
const assert=require('node:assert/strict')
const planes=require('./bidang.cjs')
const rad=Math.PI/180
const sample=(yaw,pitch)=>planes(false,yaw*rad,{pitch:pitch*rad})
let tested=0,largestStep=0,maxSetback=0,maxReach=0
for(const pitch of [-22,-18,-14,-10,-5,0,5,10,14,18,22]){
 let prev
 for(let i=0;i<=360;i++){
   const yaw=i/4,sk=sample(yaw,pitch),q=sk.outline
   const reach=q[5].at(-2)-q[3].at(-2),label='yaw '+yaw+' pitch '+pitch
   for(let j=3;j<=13;j++)assert(q[j].at(-1)>q[j-1].at(-1),'Fold in silhouette '+j+' '+label)
   assert(q[14].at(-1)<q[13].at(-1),label)
   assert(sk.ear<sk.eye(-1).x&&sk.eye(-1).x<sk.nose,label)
   if(yaw>=45&&prev!==undefined){
     largestStep=Math.max(largestStep,Math.abs(reach-prev))
     maxSetback=Math.max(maxSetback,prev-reach)
     assert(reach>=prev-.001,'Temporary spike at '+label)
     assert(Math.abs(reach-prev)<.5,'Sudden nose motion at '+label)
   }
   if(yaw>=45&&yaw<=60)maxReach=Math.max(maxReach,reach)
   if(yaw>=60){
     assert(sk.nose>sk.lips&&sk.nose>sk.chin,label)
     assert(sk.lips<q[8].at(-2)-23,'Mouth outside lip '+label)
   }
   prev=reach;tested++
 }
}
assert(maxReach<19,'Recheck orbital depth in the three-quarter view')
console.log(JSON.stringify({tested,largestStep,maxSetback,maxReach}))
