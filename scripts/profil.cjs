// Three-quarter & profile drawing for the long face. The keys describe
// a *single* silhouette, with matching stations in each pose. x right, y down.
// Screen roll is already applied by the caller. Pitch uses the same ear pivot
// as the orbit, mouth and cheek, even where the leading edge changes ownership.
const {sin,cos,abs,PI,min,max}=Math
const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,t)=>a+(b-a)*t
const stations=[0,15,30,40,50,60,75,90]
function interp(a){
 const i=Math.min(6,Math.max(0,stations.findLastIndex(x=>x<=a)))
 const span=stations[i+1]-stations[i],t=sat((a-stations[i])/span)
 return (...v)=>{
   const slope=k=>(v[k+1]-v[k])/(stations[k+1]-stations[k])
   const tangent=k=>{
      if(!k)return slope(0)
      if(k===7)return 0
      const l=slope(k-1),r=slope(k)
      return l*r<=0?0:2*l*r/(l+r)
   }
   return mix(v[i],v[i+1],ease(t))+t*(1-t)*span*((1-t)*tangent(i)-t*tangent(i+1))
 }
}
module.exports=function profile(theta,model,sk,project,pivot,rings,angle){
 const a=theta*180/PI,K=interp(a),A=sin(theta),B=cos(theta),P=model.pitch
 const edge=ease((a-39)/27),noseEdge=ease((a-42)/18)
 const Y=K(194,194,194,193,192,190,189,188)
 const H=K(120,120,120,119,119,118,117,117),N=K(69,69,69,69,69,68,68,68)
 const W=K(147,148,149,149,147,144,141,138)
 const root=K(146,147,148,147,144,138,132,128)
 const tip=K(137,140,144,146,150,155,157,158)
 const sub=K(126,130,136,139,140,138,136,135)
 const lip=K(92,107,122,130,134,136,136,136)
 const cleft=K(69,89,109,119,125,129,130,130)
 const point=K(33,60,88,102,114,121,125,127)
 const X=K(0,29,55,71,86,98,110,115)
 const jx=K(-94,-89,-81,-71,-60,-47,-26,-7)
 const jy=K(106,105,103,101,99,97,94,92)
 const rear=K(-146,-145,-139,-132,-120,-108,-88,-63)
 // The jaw pivots below the ear, with a long taper to a curved chin.
 // Preserve a small chin arc and carry the taper through the far cheek.
 // The bridge grows out of the far cheek progressively. No temporary dip
 // between the orbit and the tip. Match the tangents at nose base and chin.
 const h=K(13,13,12,12,11,11,10,10),c=K(4,4,4,4,4,4,4,4)
 const points=[
 [rear,-30],[rear-8,-148,-112,-222,-14*A,-226],[100-12*A,-226,W+9,-149,W,-38],
 [W-1,-21,root+.9,-10,root,5],
 [root-.75,20, mix(tip+5,tip-14,edge),N-24, mix(tip+2,tip-4,edge),N-7],
 [mix(tip+1,tip-1.2,edge),N-3,tip+.7*edge,N-1,tip,N],
 [tip-1.5,N+3,sub+1.7,N+10,sub,N+14],
 [sub-2,N+19,mix(lip+10,lip-1,edge),H-13,mix(lip+5,lip,edge),H-6],
 [mix(lip+3,lip+.3,edge),H-4,mix(lip+1.2,lip+.5,edge),H-2,lip,H],
 [lip-1.1,H+2,mix(lip-5,lip-1,edge),H+5,mix(lip-8,lip-1.4,edge),H+7],
 [mix(lip-12,lip-2,edge),H+10,cleft+mix(5,.1,edge),H+14,cleft,H+18],
 [cleft-mix(10,1,edge),H+24,point+mix(8,0,edge),Y-37,point,Y-29],
 [point-1,Y-21,X+h+6,Y-9,X+h,Y-c],
 [X+h-4,Y-1.3,X+4.5,Y,X,Y],
 [X-4.5,Y,X-9,Y-1.7,X-13,Y-4.6],
 [X-33-19*A,Y-18.5+3*A,jx+23+7*A,jy+29-4*A,jx,jy],
 [jx-17-4*A,jy-25+4*A,rear+17,75,rear+10,51],
 [rear+6,39,rear+3,23,rear+2,6],[rear+1,-10,rear,-23,rear,-30]]
 // Keep the silhouette smooth while the nose is still on the front plane.
 // De Casteljau puts matching knots on three continuous arcs.
 const L=K(88,102,116,124,129,133,134,135)
 const nodes=[]
 function split(p,b,c,d,cuts){
    const lerp=(x,y,t)=>[mix(x[0],y[0],t),mix(x[1],y[1],t)]
    let prev=0
    for(const stop of cuts){
      const u=(stop-prev)/(1-prev),l=lerp(p,b,u),mid=lerp(b,c,u),r=lerp(c,d,u)
      const e=lerp(l,mid,u),f=lerp(mid,r,u),end=lerp(e,f,u)
      nodes.push([...l,...e,...end])
      p=end;b=f;c=r;prev=stop
    }
    nodes.push([...b,...c,...d])
 }
 const cheek=K(126,131,137,139,141,143,144,145),turnK=K(18,16,13,11,9,7,7,7)
 const post=K(20,18,15,14,13,12,11,11)
 split([root,5],[root-.95,22],[cheek+7,49],[cheek,N],[.875])
 split([cheek,N],[cheek-7,89],[L+turnK*.59,H-13],[L,H],[.25,.87])
 split([L,H],[L-turnK,H+22],[X+h+post,Y-4-post*.63],[X+h,Y-c],[.11,.27,.63])
 for(let i=4;i<=12;i++)points[i]=points[i].map((x,j)=>mix(nodes[i-4][j],x,i<=6?ease((a-37)/23):ease((a-45)/20)))
 const outline=points.map((v,i)=>v.flatMap((x,j)=>{
   if(j%2)return []
   let y=v[j+1],d=0
   if(i>=2&&i<=12){
     const z=i<4?114:i<6?152:i<9?133:126
     d=mix(9+88*ease((y-13)/166),z*B,noseEdge)
   }else if(i===13||i===14)d=115*B
   else if(i===15)d=K(74,78,83,86,89,91,94,96)
   else if(i===16)d=41
   const pt=pivot(x,y,d)
   return pt.slice(0,2)
 }))
 const chin=outline[13].slice(-2),jaw=outline[15].slice(-2)
 // At steep pitch the foreshortened near corner must still reach the
 // low point of the chin from above. Adjust only the short terminal arc.
 const low=outline[13][5],arc=outline[12],rise=low-arc[5]
 if(rise<.6){
   arc[5]=low-.6
   arc[3]=min(arc[3],arc[5]-.36)
   outline[13][1]=low-.22
   outline[13][3]=low
 }
 const ear=project(-148,17,-19),earFar=project(148,17,-19)
 const anchor=(x,y,z)=>{const [u,v]=project(0,y,z);return [u+x-A*z,v]}
 const eye=s=>{
   const far=s>0
   const q=project(60*s,0,112)
   const x=far?K(60,85,102,112,125,148,163,172):K(-60,-33,-4,17,36,53,74,85)
   const w=far?K(1,.934,.804,.695,.576,.456,.436,.432):K(1,1,.992,.978,.95,.907,.831,.755)
   return {x:x+q[0]-(s*60*B+112*A),y:q[1]+s*A*.72,w,visible:!far||a<58,slant:(far?-.25:.24)*sin(P)*B,alpha:far?1-ease((a-53)/5):1}
 }
 const bridge=anchor(K(0,31,60,82,104,119,125,128),1,121)
 const nose=anchor(K(0,36,70,94,118,151,155,157),N,154)
 const mouth=anchor(K(0,31,59,77,94,104,110,112),H,128)
 const tipEnd=outline[5].slice(-2)
 for(let i=0;i<2;i++)nose[i]=noseEdge===1?tipEnd[i]:mix(nose[i],tipEnd[i],noseEdge)
 const lipEdge=outline[8].slice(-2)
 mouth[0]=mix(mouth[0],lipEdge[0]-K(32,32,32,32,33,31,28,27),edge)
 mouth[1]=mix(mouth[1],lipEdge[1],edge)
 return {...sk,project,pivot,rings,eye,ear:ear[0],earY:ear[1],earFar,chin:chin[0],yC:chin[1],jaw,neckAnchor:[ear[0]-7,ear[1]+31],
   nose:nose[0],yN:nose[1],lips:mouth[0],yM:mouth[1],bridge:bridge[0],bridgeY:bridge[1],outline,
   forehead:project(0,-124,120),crown:project(0,-235,-14),rear:project(0,-69,-204),angle,farLimit:58}
}
