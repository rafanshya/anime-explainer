// Exercise the complete pitch and yaw range independently of drawing scale.
// Node.js 20+ with no third-party dependencies.
const assert=require('node:assert/strict')
const planes=require('./bidang.cjs')
const rad=Math.PI/180, abs=Math.abs
let count=0,drift=0,worst=0,closest=Infinity
for(let round of [true,false])for(let pitch of [-22,-18,-12,-6,0,6,12,18,22]){
 let prev
 for(let j=0;j<=360;j++){
  const yaw=j*.25,th=yaw*rad,ph=pitch*rad
  const p=planes(round,th,{pitch:ph})
  const near=p.eye(-1),far=p.eye(1)
  const label=(round?'round':'long')+' '+yaw+' / '+pitch
  const data=[near.x,near.y,near.w,far.x,far.y,far.w,p.nose,p.yN,p.lips,p.yM,p.chin,p.yC,p.ear,p.earY,...p.outline.flat()]
  assert(data.every(Number.isFinite),label)
  assert.deepEqual(p.outline[0],p.outline.at(-1).slice(-2),label)
  assert.deepEqual([p.chin,p.yC],p.outline[13].slice(-2),label)
  assert(p.ear<near.x&&near.x<p.nose&&p.jaw[0]<p.chin,label)
  assert(near.y<p.yN&&p.yN<p.yM&&p.yM<p.yC,label)
  assert(near.w<=1&&near.w>.72&&far.w>.4,label)
  assert.equal(far.visible,yaw<(round?50:58),label)
  if(yaw>=60)assert.deepEqual([p.nose,p.yN],p.outline[5].slice(-2),label)
  closest=Math.min(closest,p.yN-near.y,p.yM-p.yN,p.yC-p.yM)
  // Rotation about the ear axis preserves distances in the skull, even
  // when orthographic foreshortening hides the original width onscreen.
  const src=[[-151,22,-23],[0,-69,-204],[0,0,114],[68,0,108],[0,166,91]]
  for(let i=0;i<src.length;i++){
   const L=src[i],R=src[(i+1)%src.length],dist=(x,y)=>Math.hypot(...x.map((d,i)=>d-y[i]))
   const e=abs(dist(L,R)-dist(p.project(...L),p.project(...R)))
   assert(e<1e-8,label)
   drift=Math.max(drift,e)
  }
  if(prev) {
   const step=Math.max(...data.map((v,i)=>abs(v-prev[i])))
   assert(step<2.75,'Jump at '+label+' = '+step)
   worst=Math.max(worst,step)
  }
  prev=data;count++
 }
}
console.log(JSON.stringify({samples:count,maxStepAtQuarterDegree:worst,skullDistanceError:drift,minVerticalFeatureGap:closest}))
