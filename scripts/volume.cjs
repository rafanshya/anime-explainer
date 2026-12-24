// CPU triangle renderer. Orthographic camera, textured sections and a per-pixel depth test.
// The same rest geometry is used at every angle. Units refer to the source atlas.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {floor,ceil,min,max,sin,cos,sqrt,abs}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), s=x=>clamp(x)**2*(3-2*clamp(x))
const lerp=(a,b,k)=>a+(b-a)*k
function mesh(w,h,step){
 let nx=ceil((w-1)/step),ny=ceil((h-1)/step),vs=[],ts=[]
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
  let j=vs.length
  vs.push({u:min(w-1.001,x*step),v:min(h-1.001,y*step),x:0,y:0,z:0})
  if(x&&y){let a=j-nx-2,b=a+1,d=j-1;ts.push([a,b,j],[a,j,d])}
 }
 return {vs,ts}
}
function surface(src,w,h,step,ww,hh,X,Y,scale){
 let {vs,ts}=mesh(w,h,step)
 const out=createCanvas(ww,hh),c=out.getContext('2d'),a=c.createImageData(ww,hh),p=a.data,z=new Float32Array(ww*hh)
 function tri(A,B,C,tex){
  let x0=A.x,y0=A.y,x1=B.x,y1=B.y,x2=C.x,y2=C.y
  let x01=x1-x0,x02=x2-x0,y01=y1-y0,y02=y2-y0,det=x01*y02-y01*x02
  if(det<=.0000001)return
  const le=max(0,ceil(min(x0,x1,x2))),ri=min(ww-1,floor(max(x0,x1,x2)))
  const top=max(0,ceil(min(y0,y1,y2))),bot=min(hh-1,floor(max(y0,y1,y2)))
  if(le>ri||top>bot)return
  let bx=y02/det,by=-x02/det,cx=-y01/det,cy=x01/det
  for(let y=top;y<=bot;y++){
   let b=(le-x0)*bx+(y-y0)*by,q=(le-x0)*cx+(y-y0)*cy
   for(let k=y*ww+le,e=y*ww+ri;k<=e;k++,b+=bx,q+=cx){
    if(b<-.00001||q<-.00001||b+q>1.00001)continue
    let depth=A.z+(B.z-A.z)*b+(C.z-A.z)*q
    if(depth<z[k])continue
    let u=A.u+(B.u-A.u)*b+(C.u-A.u)*q,v=A.v+(B.v-A.v)*b+(C.v-A.v)*q
    let ix=u|0,iy=v|0,idx=(iy*w+ix)*4,bt=idx+4*w,off=k*4
    if((tex[idx+3]|tex[idx+7]|tex[bt+3]|tex[bt+7])===0)continue
    let dx=u-ix,dy=v-iy,l=(1-dx)*(1-dy),r=dx*(1-dy),m=(1-dx)*dy,n=dx*dy
    const al=tex[idx+3]*l+tex[idx+7]*r+tex[bt+3]*m+tex[bt+7]*n
    if(al<5)continue
    const light=A.light+(B.light-A.light)*b+(C.light-A.light)*q
    const blend=al>248||p[off+3]===0?1:al/255
    const oldAlpha=p[off+3]
    p[off+3]=al+(1-al/255)*oldAlpha;z[k]=depth
    for(let j=0;j<3;j++){
     let col=(tex[idx+j]*l+tex[idx+4+j]*r+tex[bt+j]*m+tex[bt+4+j]*n)*light
     p[off+j]=col*blend+p[off+j]*(1-blend)
    }
   }
  }
 }
 // Skip transparent tiles. Transparent boundaries are antialiased over the layer underneath.
 function attach(tile){
  const data=tile.getContext('2d').getImageData(0,0,w,h).data
  const faces=ts.filter(([i,j,k])=>{
    let A=vs[i],B=vs[j],C=vs[k]
    let x0=floor(min(A.u,B.u,C.u)),x1=ceil(max(A.u,B.u,C.u))
    for(let y=floor(A.v);y<=ceil(C.v);y++){
     let start=(y*w+x0)*4+3
     for(let x=start;x<=start+(x1-x0)*4;x+=4)if(data[x]>3)return true
    }
    return false
  })
  return {faces,data}
 }
 return {vs,attach,paint(ctx,project,layers,level,apart){
  z.fill(-1e6);p.fill(0)
  for(let n=0;n<=level;n++){
   let layer=layers[n]
   for(let v of vs){
    let q=project(v,n)
    v.x=X+(q[0]+apart*(n-1.5))*scale;v.y=Y+q[1]*scale;v.z=q[2]+n*.001;v.light=q[3]
   }
   for(let t of layer.faces)tri(vs[t[0]],vs[t[1]],vs[t[2]],layer.data)
  }
  c.putImageData(a,0,0);ctx.drawImage(out,-X/scale,-Y/scale,ww/scale,hh/scale)
 }}
}
// Every material is cut on a different surface, in atlas coordinates.
// Level 0 is a neutral, fully clothed dress form. Level 1 includes the white
// undershirt. The lighter lapel strip at level 3 sits above the main robe.
function makeLayers(m,img){
 const canvas=()=>createCanvas(622,606),form=canvas(),under=canvas(),robe=canvas(),trim=canvas()
 const draw=c=>c.drawImage(img,630,0,622,606,0,0,622,606)
 const fabric=(c,path,fill,line,w=1.7)=>{
  const P=new Path2D(path)
  c.fillStyle=fill;c.fill(P);if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(P)}
 }
 function matte(c,points,fn){
  c.save();c.clip(new Path2D(points));fn(c);c.restore()
 }
 function grad(c,x,X,colors){
  const g=c.createLinearGradient(x,0,X,0);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 let a=form.getContext('2d'),b=under.getContext('2d'),d=robe.getContext('2d'),e=trim.getContext('2d')
 const mannequin='M277 56 L335 56 Q337 88 351 96 L433 136 Q462 153 456 194 L416 332 Q403 383 400 456 L427 594 L184 594 Q213 422 194 345 L157 194 Q156 153 182 136 L260 96 Q274 89 277 56Z'
 fabric(a,mannequin,grad(a,155,450,['#383949','#716e84','#9895a7','#64647e','#393749']),'#383642')
 fabric(a,'M220 156 Q310 189 394 156 Q342 236 220 156','#36335435')
 fabric(a,'M209 381 Q302 404 400 381 L400 398 Q311 422 210 397 Z','#39355580')
 const shirt='M262 83 L221 113 Q176 132 162 161 L118 342 L160 359 L176 299 L164 412 L158 598 L449 598 L452 402 L437 290 L457 359 L491 341 L454 168 Q448 135 407 120 L350 83 Z'
 fabric(b,shirt,grad(b,130,469,m?['#77758d','#b6afca','#ebe8ea','#c6c2d5','#858396']:['#282441','#474265','#716a93','#454267','#2f2d4a']),'#25213d')
 for(let sign of [-1,1]){
  b.save();b.translate(307,0);b.scale(sign,1)
  fabric(b,'M119 162 Q101 236 83 351 L97 280 L128 229 L105 315 L98 399 L143 201 Z','#342b5035')
  fabric(b,'M12 405 L88 358 Q67 387 12 405','#342b5045')
  b.restore()
 }
 const cut=m?'M244 0 L249 71 Q259 100 307 171 Q359 102 364 68 L368 0 Z':'M271 0 L268 63 C236 133 235 224 236 313 L237 410 L226 606 L388 606 L378 432 C378 250 378 133 346 63 L342 0 Z'
 const lining=m?'M244 0 L248 71 Q259 107 307 179 Q359 108 365 67 L369 0Z':'M270 0 L267 62 C234 130 232 234 234 313 L234 410 L222 606 L392 606 L382 430 C382 238 380 132 348 62 L343 0Z'
 matte(b,lining,draw)
 // Inner shirt, the top of the neck and its cast shadow share the neck socket.
 const bib=m?'M264 30 L264 66 Q305 132 345 67 L345 30 Z':'M271 42 L268 65 Q306 129 346 65 L343 42 Z'
 matte(b,bib,draw)
 draw(d);d.save();d.globalCompositeOperation='destination-out';fabric(d,cut,'white');d.restore()
 // A raised braid and a matching sash get a separate bend and edge light.
 const braid=m?'M362 80 Q349 117 309 172 Q264 111 252 79 L226 95 C228 109 258 162 288 202 C252 252 205 330 192 392 Q204 403 221 404 C254 324 371 157 385 93 Z M184 403 Q299 412 416 403 L417 456 L324 459 L362 597 L305 597 L305 457 L292 597 L247 597 L285 458 L183 455 Z':'M258 87 Q244 128 239 186 L236 345 L234 435 L225 597 L178 597 L191 426 C190 289 173 131 223 109 Z M356 88 Q376 140 377 228 L378 420 L388 597 L436 597 L423 430 C428 286 442 136 392 109 Z'
 matte(e,braid,z=>{
  draw(z)
  const sh=grad(z,149,450,['#d4ae5026','#fff7d300','#f5e9d600','#16102021'])
  z.globalCompositeOperation='source-atop';z.fillStyle=sh;z.fillRect(0,0,622,606)
 })
 // Narrow shadows underneath the overlapping edges are painted onto the lining.
 b.save();b.globalCompositeOperation='source-atop';b.strokeStyle='#1b153838';b.lineWidth=9;b.stroke(new Path2D(cut));b.restore()
 // The undecorated preview lets the artist isolate the underlying fabric.
 // Production uses the dyed and embroidered backing beneath its raised braid.
 const plain=canvas(),p=plain.getContext('2d')
 p.drawImage(robe,0,0);p.save();p.globalCompositeOperation='source-atop'
 p.clip(new Path2D(braid))
 p.fillStyle=grad(p,148,459,m?['#63844d','#97c479','#83b36e','#709452','#547647']:['#24223e','#3e3857','#514965','#423957','#26203a'])
 p.fillRect(0,0,622,606);p.restore()
 return [form,under,robe,trim,plain]
}
function robe(m,img){
 const W=622,H=606,geo=surface(null,W,H,16,718,704,350,54,1.045)
 const u=m?304:307,v0=m?32:45
 const layers=makeLayers(m,img).map(geo.attach)
 for(let v of geo.vs){
  const x=v.u-u,y=v.v-v0
  v.X=x;v.Y=y
  const R=210+101*s((y-78)/412)
  let section=sqrt(max(.034,1-(x/R)**2))
  v.Z=lerp(35,98,s((y+29)/235))*section
  v.sh=s((abs(x)-60)/121)*s((y-14)/60)
  v.rib=s((y+1)/120)*(1-s((y-122)/360))
  v.belt=s((y-72)/367)
  v.k=s((y-24)/195)
  v.fold=sin(x*.066+sin(y*.011)*1.4)
 }
 function paint(c,yaw,riseL,riseR,breath,arm,hips,bank,o={}){
  const time=o.time||0,drift=o.drape||0,hem=o.hem||0,level=o.level??3
  const spring=o.fabric||0
  function rot(v,n){
   const {X:x,Y:y,Z:z,sh,rib,belt,k,fold}=v
   const sign=x<0?-1:1,lift=x<0?riseL:riseR
   const top=s((y-6)/72),outer=n>=2,trim=n===3
   const loose=outer?(k*.45+.55*belt)*(1+.4*sh):0
   const layer=outer?(trim?1.12:1):0
   const flutter=sin(2.58*time-.0098*y+sign*1.71)
   const angle=lerp(yaw,hips,belt*(1-.09*sh))+layer*(drift*(1-.74*belt)+hem*.5*belt)*top
   const rise=sin(angle),turn=cos(angle)
   // Shape of a section at this height. The clavicle moves relative to the waist.
   const shoulder=sh*(1-.76*belt),outside=s(-sign*rise)
   let dx=x*(1+.014*breath*rib)+sign*sh*max(0,lift)*.25
   dx+=loose*(spring*(trim?.86:1)+flutter*(trim?1.08:2.26)+fold*.9)*top
   dx+=sign*layer*top*(.45+belt*.65)+sign*sh*rise*rise*14
   const depth=[-13,0,8.5,11][n]
   const Z=z+depth*(.14+.86*top)+top*(layer*2.7*fold+rib*(breath*2.6+spring*.14))
   let X=dx*(turn+.079*rise**2)+rise*(Z-31)+belt*(17*bank-6*(yaw-hips))
   X-=sin(yaw)*12*top*(1-belt)*(1-sh)
   X-=sign*sh*outside*5
   let roll=shoulder*x*(bank*.53-.033*rise)
   let Y=y-sh*lift*(1-.58*belt)-3.9*breath*rib+roll-5*outside*sh
   Y+=loose*(1.33*flutter+layer*spring*.35)*sign
   // Grazing light moves over the shoulder and the wrapped sleeve in the turn.
   const norm=(x/260)*turn+rise*.91
   let light=1-.142*max(0,norm-.09)*top+.075*max(0,-norm)*top
   light+=layer*top*(.012*fold+.016*flutter)+.074*outside*sh
   if(trim)light+=.054*Math.pow(.5+.5*sin(time*2.8-y*.017+sign*1.8),3)
   if(n===1)light-=.105*k*min(1,abs(x)/99)
   return [X,Y,turn*Z-rise*dx,light]
  }
  const stack=level===2?[layers[0],layers[1],layers[4]]:layers
  geo.paint(c,rot,stack,level,o.apart||0)
 }
 return {paint}
}
module.exports={robe,makeLayers}
