const assert=require('node:assert/strict')
const sample=require('./gerak.cjs')
const seq=[[0,0],[.25,68,1.08],[1.81,-52,1.4]]
const total=4.8
const options={duration:total,from:0,to:1,blinks:[.47],turn:.25}
const at=(s,t)=>sample(s,t,options).pose
const last=at([...seq],total)
const frames=Array.from({length:289},(_,i)=>at(seq,i/60))
assert.deepEqual(last,frames.at(-1),'Frame depends on sampling order')
const deg=x=>x*180/Math.PI
assert(Math.abs(deg(last.yaw)+52)<.01)
assert(Math.abs(deg(last.torso)+52*.55)<.01)
assert(Math.abs(deg(last.hips)+52*.225)<.01)
assert(at(seq,.21).look>.25 && Math.abs(deg(at(seq,.21).yaw))<3)
// At .47 s the next full frame is 29. Check the approach and release too.
assert(frames[28].blink>.96 && frames[28].blink<frames[29].blink)
assert.equal(frames[29].blink,1)
assert(frames[32].blink>0 && frames[32].blink<frames[29].blink)
assert.equal(frames[40].blink,0)
const response=sample(seq,.5,{...options,voice:1,amplitude:Array.from({length:60},(_,i)=>i===30?1:0)})
assert(response.pose.talk>0 && response.pose.talk<=.2)
assert(frames.some(f=>Math.abs(f.flow[11]-f.flow[0])>.001))
let maxStep=0
for(const [i,f] of frames.entries()){
 for(const n of [f.yaw,f.torso,f.hips,f.lean,f.blink,f.look,f.drape,f.hem,...f.flow,...f.spring])assert(Number.isFinite(n))
 if(i)maxStep=Math.max(maxStep,Math.abs(deg(f.yaw-frames[i-1].yaw)))
}
assert(maxStep<4,'Abrupt change of direction')
assert.throws(()=>sample([[0,0],[.2,30,0]],0),RangeError)
console.log('Turn, gaze, blink, hair, cloth, frame order OK. Max turn per frame',maxStep.toFixed(3))
