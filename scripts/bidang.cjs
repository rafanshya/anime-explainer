// Local axes in drawing units: x to viewer's right, y down, z towards camera.
// Keep the five original model-sheet drawings as line-of-action corrections.
// First turn a 3D landmark cage about the ear, then remove the screen roll
// applied by the actor. The residual preserves angular volume under the ink.
const modelSheet=require('./anatomi-kepala.cjs')
const {cos,sin,sqrt,abs,min,max,PI,atan2}=Math,cl=x=>max(0,min(1,x)),S=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,u)=>a+(b-a)*u
module.exports=function planes(m,theta,model){
 const a=theta*180/PI,A=sin(theta),B=cos(theta)
 const sk=modelSheet(m?'round':'long',a,0)
 const P=model.pitch,cp=cos(P),sp=sin(P)
 const turn=atan2(A*sp,cp),ct=cos(turn),st=sin(turn)
 const d=sp*B,h=sk.yC,front=m?115:118
 function project(x,y,z){
  const Y=(y-14)*cp+z*sp, Z=z*cp-(y-14)*sp
  const X=x*B+Z*A
  return [X*ct+Y*st,14+Y*ct-X*st,Z*B-x*A]
 }
 // A section in the illustration has a neutral screen abscissa and a
 // view-space depth. Recover its position before the turn.
 function pivot(x,y,depth){
  return project(B*x-A*depth,y,A*x+B*depth)
 }
 const contour=sk.outline.map((seg,i)=>seg.flatMap((v,j)=>{
  if(j%2)return []
  const x=v,y=seg[j+1],back=i>=16
  let depth=back?mix(45,5,A):mix(6,105,S((y-41)/(h-41)))
  if(i===0||i===18||i===19)depth=0
  if(i===14||i===13)depth=97*B
  if(i===15)depth=mix(81,61,A)
  if(i>=3&&i<=12){
    let z=i<=4?114:i===5?157:i<11?128:110
    depth=mix(depth,z*B,S((a-32)/27))
  }
  const point=pivot(x,y,depth)
  let py=point[1],px=point[0]
  if(i>=13&&i<=16){
    let near=i>=14
    const jawFactor=(i===13||i===14)?.54:1
    py+=max(0,-d)*jawFactor*(near?20:10)
  }
  return [px,py]
 }))
 // The bridge passes the far orbital rim as the far lid disappears.
 const flank=S((a-39)/12)*(1-S((a-51)/15))
 const pegs=[0,0,6,13,8,-7,7,3,2,2,0]
 for(let i=2;i<pegs.length;i++) for(let j=0;j<3;j++){
   let p=(j+1)/3
   if(i===5)p=[.48,.94,1][j]
   contour[i][2*j]-=flank*mix(pegs[i-1],pegs[i],p)
 }
 // Mouth, bridge, subnasale and ear all turn in the same basis.
 const ear=project(-151,22,-23),earFar=project(151,22,-23)
 const e0=sk.eye
 const eye=s=>{
   let far=s>0, base=e0(s),x=(m?68:59)*s
   let q=project(x,0,m?108:111)
   const profile=S((a-24)/66),space=far?12:3
   const X=(far?34*S((a-39)/13):0)+mix(q[0],base.x,far?.39:.54+.46*profile)-space*S((a-5)/34)*(1-S((a-45)/27))
   const Y=q[1]+(far?2:-1)*A
   let w=far?(1-.48*S((a-20)/28))*(1-.08*A):1-.241*S((a-36)/54)
   return {x:X,y:Y,w,visible:base.visible,slant:(far?-.35:.33)*d*(1-.38*A)}
 }
 const E=ear[0],EY=ear[1]
 let chin=contour[13].slice(-2)
 let jaw=contour[15].slice(-2)
 // Keep the tangent of the underside continuous at the tip of the chin.
 const [xc,yc]=chin,[xj,yj]=jaw,[xl,yl]=contour[11].slice(-2)
 const f=S((a-30)/41),w=mix(17,13,f),h1=mix(5,3.5,f),r=xc-xj
 contour[12]=[xl-(xl-xc)*mix(.24,.12,f),yl+(yc-yl)*.36,xc+w*1.56,yc-h1*2,xc+w,yc-h1]
 contour[13]=[xc+w*.5,yc-h1*.16,xc+5,yc,xc,yc]
 contour[14]=[xc-5,yc,xc-11,yc-1,xc-17-3*A,yc-4.9+1.3*A]
 contour[15]=[xc-r*.43,yc-(yc-yj)*.25,xj+22,yj+18-6*A,xj,yj]
 const point=(target,y,z)=>{let q=project(0,y,z);return [target+q[0]-z*A,q[1]]}
 let nose=point(sk.nose,sk.yN,m?156:160),lip=point(sk.lips,sk.yM,m?121:118)
 let tip=contour[5].slice(-2),lipEdge=contour[8].slice(-2)
 const meet=S((a-42)/11)
 nose=nose.map((x,i)=>mix(x,tip[i],meet))
 lip[0]=mix(lip[0],lipEdge[0]-(m?10:16),meet)
 lip[1]=mix(lip[1],lipEdge[1],meet)
 let bridge=point(sk.bridge,4,123)
 const bridgeCorrection=S((a-15)/22)*(1-S((a-40)/16))
 nose[0]-=8*bridgeCorrection
 bridge[0]-=8*bridgeCorrection
 // Orthographic projection of the skull ellipsoid supports the wrap guides.
 const rings=[]
 for(let j=0;j<3;j++){
  const line=[]
  for(let i=0;i<=40;i++){
   const t=2*PI*i/40
   let p=j===0?[151*sin(t),0,139*cos(t)-12]:j===1?[0,-53+176*cos(t),157*sin(t)-16]:[159*cos(t),-64+180*sin(t),-16]
   line.push(project(...p))
  }
  rings.push(line)
 }
 if(!m)return require("./profil.cjs")(theta,model,sk,project,pivot,rings,turn)
 return {...sk,project,pivot,rings,eye,ear:E,earY:EY,earFar,chin:chin[0],yC:chin[1],jaw,neckAnchor:[E-7,EY+31],
   nose:nose[0],yN:nose[1],lips:lip[0],yM:lip[1],bridge:bridge[0],bridgeY:bridge[1],outline:contour,
   forehead:project(0,-133,120),crown:project(0,m?-207:-243,-14),rear:project(0,-69,-204),angle:turn}
}
