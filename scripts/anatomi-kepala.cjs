// Anime head construction. Unitless coordinates in a local, right-facing view.
// Use dir to mirror the whole drawing. Adjust the stations against the model sheet.
// The two sample rigs use the same landmark IDs, with different heights and sockets.
const DEG=Math.PI/180, clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,v)=>a+(b-a)*v
// Shape-preserving Hermite. No extra pause or overshoot at an intermediate drawing.
function curve(a,knots){
 const i=Math.max(0,knots.findLastIndex(x=>x<=a))
 if(i===knots.length-1)return (...v)=>v[i]
 const h=knots[i+1]-knots[i],t=clamp((a-knots[i])/h)
 return (...v)=>{
  const d=k=>(v[k+1]-v[k])/(knots[k+1]-knots[k])
  function slope(k){
    if(k===0)return d(0)
    if(k===knots.length-1)return 0
    const l=d(k-1),r=d(k)
    return l*r>0?2*l*r/(l+r):0
  }
  return mix(v[i],v[i+1],smooth(t))+h*t*(1-t)*((1-t)*slope(i)-t*slope(i+1))
 }
}
function head(style,angle,dip=0){
 if(!['round','long'].includes(style)||!Number.isFinite(angle)||Math.abs(angle)>90.001||!Number.isFinite(dip))throw Error('Expected round or long, yaw -90..90 degrees and finite dip.')
 const m=style==='round',a=Math.min(Math.abs(angle),90),dir=angle<0?-1:1
 const A=Math.sin(a*DEG),B=Math.cos(a*DEG),k=curve(a,[0,30,45,60,90])
 const z=smooth((a-32)/30),side=smooth((a-40)/43)
 const yC=m?k(166,165,161,157,150):k(199,197,193,189,181)
 const yM=m?k(95,94,93,91,87):k(131,129,127,122,117)
 const yN=m?51:70,chin=m?k(0,48,68,82,93):k(0,50,70,85,96)
 const ear=k(-151,-138,-115,-85,-20),earY=22+8*A
 const bridge=k(0,59,91,117,124)
 const nose=m?k(0,76,118,149,155):k(0,81,123,152,158)
 const lips=m?k(0,58,88,116,121):k(0,59,88,111,115)
 const edge=k(146,147,145,138,135)
 const neckAnchor=[ear-8,earY+27]
 const eye=sign=>{
  const far=sign>0
  const x=far?(m?k(68,112,136,154,166):k(59,109,136,154,166)):(m?k(-68,-3,37,69,88):k(-59,5,41,72,91))
  const w=far?(1-.998*smooth((a-27)/23)**1.45):(1-(m?.27:.24)*smooth((a-34)/56))
  return {x,y:dip*(far?-9:-3)*A,w,visible:!far||a<50}
 }
 // Forehead, glabella, root of nose, bridge, tip, subnasale, lips, chin.
 // The nose only joins the silhouette when it projects beyond the far cheek.
 const root=k(144,145,142,129,123)
 const tip=m?k(138,143,142,149,155):k(129,140,140,152,158)
 const base=m?k(133,140,138,132,133):k(121,136,135,132,135)
 const lip=m?k(117,132,135,131,131):k(95,125,134,131,132)
 const point=m?k(61,93,108,114,116):k(53,93,108,116,118)
 const angleX=m?k(-113,-89,-66,-43,-5):k(-103,-85,-64,-41,-6)
 const angleY=m?k(100,99,96,93,88):k(120,118,114,109,103)
 const back=k(-146,-139,-123,-96,-67)
 const jaw=[angleX,angleY]
 let outline=[
   [back,-27],[back-12,-100,back-10,-236,0,-236],[125,-236,edge+10,-144,edge,-27],
   [edge,-16,root,-3,root,6],
   [root,17,mix(root-2,root+9,z),yN-21,mix(tip+3,tip-9,z),yN-10],
   [mix(tip+2,tip-4,z),yN-6,tip+1,yN-2,tip,yN],
   [tip-1,yN+4,base+z,yN+8,base,yN+13],
   [mix(base-4,base-2,z),yN+18,mix(lip+8,lip+1,z),yM-12,mix(lip+5,lip+1.8,z),yM-7],
   [lip+3,yM-4,lip+1,yM-1,lip,yM],
   [mix(lip-2,lip+.8,z),yM+2,mix(lip-4,lip+2,z),yM+4,mix(lip-6,lip+.5,z),yM+6],
   [mix(lip-9,lip-2,z),yM+9,mix(lip-14,lip-8,z),yM+13,mix(lip-19,lip-9,z),yM+18],
   [mix(lip-26,lip-11,z),yM+25,point+mix(10,5,z),yC-36,point,yC-29],
   [mix(45,point-4,z)+44*A*(1-z),yC-18,chin+21,yC-7,chin+15,yC-4],
   [chin+8,yC-.6,chin+5,yC,chin,yC],
   [chin-5,yC,chin-10,yC-.6,chin-16-A*4,yC-4],
   [chin-45,yC-20+11*A,angleX+20,angleY+21-6*A,angleX,angleY],
   [angleX-19,angleY-20,back+15,65+20*(1-A)*(m?0:1),back+9,54],
   [back+5,41,back+3,23,back+2,6],[back+1,-10,back,-23,back,-27]
 ]
 // At low angles the far contour is a rounded cheek from temple to chin.
 // Subdivision gives the lip and nose stations continuous correspondences.
 const W=m?113:103,J=m?100:120
 const cheek=[[edge,-27],[edge,-23,145+A,-10,144+2*A,6],[143+3*A,23,141+4*A,41,137+6*A,54],
 [131+13*A,J-35,W+19+(m?10:22)*A,J-20,mix(W,m?139:134,A),J],
 [mix(W-20,128,A),J+21,chin+45-8*A,yC-24,chin+16,yC-4],
 [chin+10,yC-.6,chin+5,yC,chin,yC]]
 function split(i,t){
  const p=cheek[i-1].slice(-2),q=cheek[i]
  const mid=(a,b)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
  let l=mid(p,q),c=mid(q,q.slice(2)),r=mid(q.slice(2),q.slice(4)),e=mid(l,c),f=mid(c,r)
  cheek.splice(i,1,[...l,...e,...mid(e,f)],[...f,...r,...q.slice(4)])
 }
 for(const [i,r] of [[2,.7],[4,.28],[5,.45],[6,.6],[8,.31],[9,.54]])split(i,r)
 const blend=smooth((a-34)/23)
 for(let i=1;i<cheek.length;i++)outline[2+i]=cheek[i].map((v,j)=>mix(v,outline[2+i][j],blend))
 return {dir,outline,eye,nose,yN,bridge,chin,yC,lips,yM,ear,earY,neckAnchor,jaw,side,lip,tip}
}
module.exports=head