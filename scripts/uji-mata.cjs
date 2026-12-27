// Check the unoccluded iris in head space, independent of camera scale.
// The canvas transform exposes the two axis lengths before clipping.
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const base=path.resolve(process.argv[2]||'Art')
;(async()=>{
 const art={m:await loadImage(path.join(base,'Maomao.png')),j:await loadImage(path.join(base,'Jinshi.png'))}
 const c=createCanvas(576,1024).getContext('2d'),ell=c.ellipse.bind(c)
 let marks=[]
 c.ellipse=function(x,y,rx,ry,...rest){
   if(rx===1 && ry===1.082){
    let {a,b,c:v,d}=this.getTransform()
    // Singular values of the projected ellipse give its major and minor radii.
    const t=(a*a+b*b)*rx*rx+(v*v+d*d)*ry*ry
    const delta=Math.sqrt(Math.max(0,t*t-4*((a*d-v*b)*rx*ry)**2))
    marks.push([Math.sqrt((t+delta)/2),Math.sqrt((t-delta)/2)])
   }
   return ell(x,y,rx,ry,...rest)
 }
 const act=require('./tokoh.cjs')(c,art)
 let out=['tokoh,sudut,jumlah_iris_digambar,diameter_panjang,diameter_pendek']
 for(let who of ['m','j']){
   let a=[],ref
   for(let deg of [0,1,-1,15,-15,30,-30,39,-39,45,-45,49,-49,51,-51,55,-55,57,-57,58,-58,60,-60,75,-75,89,-89,90,-90]){
    let yaw=deg*Math.PI/180
    marks=[];c.clearRect(0,0,576,1024)
    act(who,288,367,1,.8,{yaw,tilt:.166*Math.sin(yaw),torso:.51*yaw,hips:.24*yaw,look:.7*Math.sin(yaw)})
    assert.equal(marks.length,Math.abs(deg)<(who==='m'?50:58)?2:1)
    ref??=marks[0]
    let diff=Math.max(...marks[0].map((k,i)=>Math.abs(k-ref[i])))*2
    assert(diff<.002,'Iris scale changed at '+deg+' by '+diff)
    a.push(diff)
    out.push([who==='j'?'Jinshi':'Maomao',deg,marks.length,...marks[0].map(k=>(2*k).toFixed(4))].join(','))
   }
   console.log(who,'angles',a.length,'max diameter deviation',Math.max(...a))
 }
 if(process.argv[3])fs.writeFileSync(process.argv[3],out.join('\n')+'\n',{flag:'wx'})
})().catch(err=>{console.error(err);process.exitCode=1})
