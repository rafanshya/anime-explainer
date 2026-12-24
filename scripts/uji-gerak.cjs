// Usage: node uji-gerak.cjs Gerak.json film.mp4.json [bag2.mp4.json ...]
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const [out,...files]=process.argv.slice(2)
assert(out&&files.length,'Sertakan file tujuan dan data titik gerak dari renderer.')
let poses={}
for(const f of files){
 const a=JSON.parse(fs.readFileSync(f,'utf8'))
 for(let i of Object.keys(a)){
  assert(!(i in poses),'Frame rangkap '+i)
  poses[i]=a[i]
 }
}
let summary={}
for(const who of ['m','j']){
 let steps=[],n=0,top=0,worstAt,tilts=[],yaws=[],joint={},frames=[]
 const lengths=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 for(let f of Object.keys(poses).map(Number).sort((a,b)=>a-b)){
  const v=poses[f][who],k=poses[f-1]
  if(!v)continue
  const p=v.points,prev=k&&k.shot===poses[f].shot?k[who]:null
  assert(Object.values(p).flat().every(Number.isFinite),'Nilai tidak terdefinisi '+f)
  assert(p.hidung&&p.dagu&&p.leher&&p.dada&&p.bahuL&&p.bahuR,'Titik hilang '+f)
  n++;yaws.push(v.yaw);tilts.push(v.pitch)
  if(prev){
    const jump=Math.abs(v.yaw-prev.yaw)
    if(jump>top){top=jump;worstAt=f}
    for(let key of ['hidung','mataL','mataR','dagu','leher','bahuL','bahuR','tanganL','tanganR']){
     const point=prev.points[key]
     if(!point||!p[key])continue
     const delta=lengths(point,p[key])/v.unit
     if(!joint[key]||joint[key].distanceInHeads<delta) joint[key]={distanceInHeads:Number(delta.toFixed(5)),frame:f}
    }
    steps.push(jump)
  }
 }
 if(!n)continue
 const range=a=>[Math.min(...a),Math.max(...a)]
 summary[who==='m'?'Maomao':'Jinshi']={frames:n,yaw:range(yaws),pitch:range(tilts),maxDegreesPerFrame:+top.toFixed(2),peakFrame:worstAt,motion:joint}
}
fs.writeFileSync(out,JSON.stringify(poses))
fs.writeFileSync(path.join(path.dirname(out),'Uji-gerak.json'),JSON.stringify(summary,null,2))
console.log(JSON.stringify(summary))