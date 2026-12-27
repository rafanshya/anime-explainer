// Animated hair sections and attachments.
const {abs,min,max,cos,sin,PI}=Math
module.exports=({c,loc,dot,grad,line,path,lerp,S,sat,ear})=>{
 // Projected locks share an arc-length coordinate. The center of the
 // specular ribbon follows a lock. Its ends have separate side strands.
 function paintHair(m,im,o,pose,back){
  const {theta,dir,a,p,sy:A,cy:B,sk}=pose
  const ink=m?'#0a1822':'#140e21',light=m?'#70ddcc':'#d790e3'
  const dark=m?'#122b33':'#25132f',glow=m?'#c2fded':'#ffd2ff'
  const g0=m?['#477f79','#28524f','#102832','#18373a','#0a1c23']:['#745087','#442451','#271637','#211630','#140e20']
  // The tips and the roots see different accelerations. Values are
  // expressed along the local horizontal, before the head's roll.
  const [stiff,fringe,soft,free,tail,tip,knotX,pony]=o.spring.map(v=>dir*v)
  const limit=(value,cap)=>cap*Math.tanh(value/cap)
  const t=o.time,wind=(u,k)=>dir*(sin(2.4*t+k*1.38)*.81+sin(t*4.17+k*.47)*.45)*u
  const sweep=limit(fringe,12),swing=limit(soft*.92,20),wispy=limit(free*.88,28)
  const dip=pose.model.dip
  const bounce=limit(abs(o.vel)*2.25,7)+1.7*sin(2.43*t)-3.6*o.nod
  const hairLift=135*dip+33*dip*dip
  const extra=limit(free*.54+wind(7,3),23)
  function taper(a,b,d,z,width,color,shine){
    let v1=[a[0]+(b[0]-a[0])*.04,a[1]+(b[1]-a[1])*.04]
    let dx=d[0]-b[0],dy=d[1]-b[1],inv=width/(Math.hypot(dx,dy)||1)
    let xx=dy*inv,yy=-dx*inv
    path([a,[...b,...d,...z],[d[0]+xx*.62,d[1]+yy*.62,b[0]+xx,b[1]+yy,...v1]],color)
    if(shine)line([a,[b[0]+xx*.52,b[1]+yy*.52,d[0]+xx*.45,d[1]+yy*.45,...z]],shine,.88)
  }
  function fly(C,k,w,alpha=.7){
   let aa=bez(C,.19),bb=bez(C,.51),dd=bez(C,.94),end=C[3]
   c.save();c.globalAlpha*=alpha
   taper(aa,bb,[dd[0]+k,dd[1]-6],[end[0]+k,end[1]+w*1.6],w,ink,light+'6d')
   c.restore()
  }

  function blend(P,Q,f){return [lerp(P[0],Q[0],f),lerp(P[1],Q[1],f)]}
  function bez(C,t){
   let v=1-t
   return [0,1].map(j=>v**3*C[0][j]+3*v*v*t*C[1][j]+3*v*t*t*C[2][j]+t**3*C[3][j])
  }
  function bar(left,right,k){
   let b=left.map((P,i)=>blend(P,right[i],k));return [b[0],b[1].concat(b[2],b[3])]
  }
  function strand(l,r,i,h,strength=1,tilt=0){
   let shape=[l[0],l[1].concat(l[2],l[3]),[(l[3][0]+r[3][0])*.5,(l[3][1]+r[3][1])*.5+min(5,abs(l[3][0]-r[3][0])*.17),...r[3]],r[2].concat(r[1],r[0]),l[0]]
   path(shape,grad(0,-286,82,...g0),ink,1.45)
   c.save();c.clip()
   let band=(v,t)=>blend(bez(l,t),bez(r,t),v)
   let L=bar(l,r,.08),R=bar(l,r,.36)
   path([...L,R[1].slice(-2),[...R[1].slice(2,4),...R[1].slice(0,2),...R[0]]],grad(0,-300,60,'#ffffff1f','#e6ffff0d','#0c04184a'))
   let fac=.61+.22*sin(i*27)
   let pts=[[.02,.05],[.1,-.036],[.19,-.01],[.32,-.085],[.36,-.02],[.63,-.061],[.76,-.038],[.89,-.104],[.79,-.013],[1,-.024],[1,.066],[.87,.047],[.63,.102],[.69,.049],[.43,.082],[.49,.043],[.3,.062],[.33,.012],[.1,.082]]
   c.save();c.globalAlpha*=strength
   path(pts.map(([u,v])=>band(u,h+v*fac+tilt*(u-.5))),grad(0,-210,-111,m?'#78d2bd95':'#ce79d99c',m?'#4b97899e':'#ba76d288'))
   path([[.17,0],[.35,-.03],[.28,.015],[.45,.007],[.12,.075]].map(([u,v])=>band(u,h-.006+v)),m?'#c1ffefd1':'#f5c2ffaf')
   line([band(.145,h-.19),[...band(.08,h-.08),...band(.09,h+.09)]],glow+'77',1.28)
   c.restore()
   line(bar(l,r,.79),ink+'74',1.34);line(bar(l,r,.942),ink+'ae',1.12)
   line(bar(l,r,.058),light+'54',1.36)
   c.restore()
  }
  if(back){
   // Knot and ribbons use the same artwork across the turn. Their pivot
   // travels backwards on the skull and stays behind the fringe.
   let knot=-(m?109:142)*A+limit(knotX*.61,12),high=(m?-265:-259)+13*p+limit(o.vel*1.95,6)-108*dip+91*dip*dip
   pose.pin('simpul',knot,high-26)
   loc(knot,high,dir,limit(-knotX*.007,.117)+wind(.013,3),()=>{
    if(m){
      dot(0,-5,81,65,grad(0,-75,11,'#53887e','#1c4947','#0b2426'))
      c.save();path([[-131,-122],[131,-122],[100,-21],[38,2],[-42,6],[-103,-12]],null);c.clip()
      c.drawImage(im,206,0,246,112,-123,-109,246,112);c.restore()
    }else{
     dot(0,-8,96,77,grad(0,-61,8,'#b397b4','#7c647e','#38223f'))
     c.save();path([[-96,-53],[-47,-135],[70,-112],[94,-56],[86,23],[0,11],[-92,16]],null);c.clip()
     c.drawImage(im,221,0,192,129,-96,-113,192,129);c.restore()
    }
   },1)
   const cx=-22*A,rx=(m?186:183)+22*A*A+6*dip
   c.save()
   let inset=S((a-6)/31),xedge=lerp(215,140,inset)
   path([[-340,-385],[345,-385],[xedge-103*inset,-297],[xedge+8*inset,-246,xedge+14*inset,-112,xedge-27*inset,-31],[xedge-39*inset,33],[xedge-73*inset,131],[-340,193]],null);c.clip()
   // Hair swept toward a tied root. The nape narrows into a few free curls.
   let g=c.createRadialGradient(cx-42,-227,3,cx-10,-126,233)
   ;[g0[0],g0[1],g0[2],g0[4]].forEach((v,i)=>g.addColorStop([0,.37,.74,1][i],v))
   let silhouette=[[cx,-296],[cx+108,-299,cx+rx+9,-222,cx+rx,-106],[cx+rx,-14,cx+164,26,cx+133,49],
    [cx+95,84,cx+51,92,cx+4,98],[cx-28,94,cx-97,103,cx-126,57],
    [cx-165,22,cx-rx-3,-20,cx-rx,-99],[cx-rx+1,-215,cx-114,-303,cx,-296]]
   path(silhouette,g,ink,3.2)
   c.save();c.clip()
   for(let s of [-1,1]){
    loc(cx,0,s,0,()=>{
     // Curved bands of light define the direction of growth.
     let u=(knot-cx)*s
     for(let i=0;i<12;i++){
      let k=i/11,h=-238+279*k,b=102+80*sin(.5+2*k)
      let X=u*.64+18
      let first=[X,-281],C=[first,[125+X*.41,-288+20*k],[197-9*k,h-52],[b,h+11]]
      path([first,[...C[1],...C[2],...C[3]],[171-29*k,h-62,X*.27+110,-241-28*k,X,-281]],i%2?ink+'70':light+'26')
      line([C[0],[...C[1],...C[2],...C[3]]],i%2?light+'53':ink+'99',1.5)
     }
     taper([0,-286],[129,-304],[195,-211],[181,-52],11,light+'5c',glow+'9a')
     taper([14,-291],[133,-286],[184,-225],[191,-104],3.6,light+'ae')
    },1)
   }
   c.restore()
   for(let s of [-1,1]){
    let near=s<0?1:1-S((a-7)/49)
    if(near<.006)continue
    loc(cx,0,s,0,()=>{
     c.save();c.globalAlpha*=near
     let kick=s*(limit(-pony*.43,15)+wind(2.7,s))
     // Small crown tufts and two longer strands break the silhouette.
     for(let i=0;i<4;i++){
      let d=kick*(.45+i*.14),Y=-154+i*48
      let dest=[rx+1-3*i+d,Y]
      let L=[[18+13*i,-288+5*i],[112+12*i,-302+11*i],[rx+16,-230+i*22],dest]
      let R=[[18+13*i,-288+5*i],[111+12*i,-274+9*i],[rx-13,-201+i*26],dest]
      strand(L,R,i,.69,.5,-.04)
      if(i%2===0)fly(L,3+kick*.3,2.2,.72)
     }
     taper([32,-283],[140,-296],[200+kick*.42,-219],[rx+9+kick,-112],2.6,ink,glow+'a7')
     taper([67,-280],[134,-297],[181+kick*.56,-196],[rx+16+kick,-134],1.93,ink,light+'ae')
     for(let i=0;i<4;i++){
      const x=174-i*17,yy=69+i*15+(m?1:14),q=kick*(.85+.24*i)
      let E=[x-43+q,yy-bounce],rr=[x-11+q,-18+i*22]
      let l=[[x,-135],[x+25,-49],rr,E]
      let r=[[x,-135],[x+14,-41],[x-35+q,10+i*13],E]
      strand(l,r,i,.57,.24)
      fly(l,4+kick*.5,1.84,.8)
     }
     c.restore()
    },1)
   }
   c.restore()
   // Flyaways follow a different inertia from the tied hair.
   for(let s of [-1,1]){
    let sway=extra*s,alpha=s<0?1:1-S(a/47)
    if(alpha>.01){
     c.save();c.globalAlpha*=alpha*.82
     const endX=cx+s*(rx+13+.4*sway)
     taper([cx-39*s,-292],[cx+s*98,-317+sway*.4],[endX+s*7,-242],[endX,-149+sway],3.4*s,ink,light+'95')
     taper([cx+s*32,-286],[cx+s*159,-302],[endX+s*14,-149],[endX+extra,-102+sway],2*s,ink,light+'68')
     c.restore()
    }
   }
   // Wisps that fall behind the jaw and separate gently from the neck.
   for(let s of [-1,1]){
    let x=s*146*B-88*A
    let v=s===1?1-S((a-12)/40):1
    if(v<.003)continue
    let tug=limit(.74*free+wind(3,4*s),22)
    const E=[x+s*12+tug,(m?132:175)-bounce*1.16]
    let l=[[x-18*s,-72],[x+2*s,17],[x-31*s+tug,97],E]
    let r=[[x+18*s,-77],[x+23*s,31],[x-9*s+tug,114],E]
    c.save();c.globalAlpha*=v;strand(l,r,7,.47,.36);fly(l,7*s+tug*.62,2.9,.9)
    taper([x,4],[x+s*22,49],[x-9*s+tug*1.12,107],[x+s*32+tug*1.16,E[1]-14],3,ink,light+'66')
    c.restore()
   }
   return
  }
  // Underlayer around the crown. Its lower edge sits just above the ear.
  let rim=sk.ear
  path([[-167,-80],[-177,-217,-100,-248,-65,-246],[18,-243,14,-192,31,-166],[rim+23,-99],[rim+12,-15],[rim-2,-23,max(-162,rim-21),21,max(-163,rim-29),31],[max(-163,rim-54),32],[max(-155,rim-74),42],[-153,-23]],grad(0,-247,-27,...g0))
  if(a<24){c.save();c.globalAlpha*=1-S(a/24);path([[167,-80],[177,-217,100,-248,65,-246],[-18,-243,-14,-192,-31,-166],[135,-99],[139,-15],[153,-23,175,-40,181,-27],[168,-38]],grad(0,-247,-27,...g0));c.restore()}
  // Side scalp, covering the temple between the ear and frontal hairline.
  function temple(side){
   const near=side===-1,offset=near?A:0,earX=near?-sk.ear:151*B+23*A
   let V=near?1:1-S((a-8)/30)
   if(V<.0001)return
   loc(0,0,side,0,()=>{
    c.save()
    if(!near){if(m){c.beginPath();c.rect(lerp(199,0,V),-330,310,384);c.clip()}else c.globalAlpha*=V}
    let u=earX-10,f=(m?129:125)*B-(m?63:46)*offset
    let e=near?-A*30:0
    let contour=[[u,-3],[u-3,-35,u-18,-65,f,-103],[f-1,-153,f-24,-179,f-10,-198],[f+41,-264,e+168,-184,e+179,-101],[e+191,-11,earX+30,14,earX+18,35],[u+12,38],[u,-3]]
    path(contour,grad(0,-210,25,g0[1],g0[2],g0[4]),ink,1.6)
    c.clip()
    for(let i=0;i<9;i++){
     let v=i/9,u1=u+(174-u)*v
     let pts=[[e+10,-253],[e+139,-233,u1-12,-102,u1,52]]
     let u2=u1-17
     path([...pts,[u2,-13,u2,-141,e+10,-253]],i%2?ink+'48':light+'10',i%2?light+'20':ink+'66',1.36)
    }
    c.restore()
   },1)
  }
  temple(-1);temple(1)
  // The temporal locks run up and back from the ear. Draw them above
  // the scalp and below both the fringe and the ear to keep the overlap.
  for(let s of [-1,1]){
   let near=s<0,v=near?1:1-S((a-10)/25)
   if(v<.003)continue
   let e=(near?-sk.ear:151*B+23*A)
   let q=near?A:0
   c.save();c.globalAlpha*=v
   loc(0,0,s,0,()=>{
    let U=-(m?103:123)*A*s+limit(knotX*.55,8)*s
    let dx=s*limit(soft*.4,9)
    for(let i=0;i<6;i++){
     let k=i/5,end=[e-9+(76+71*q)*k+dx,-20+113*k-61*k*k+19*sin(i*3.54)]
     end[0]=min(164+q*5,end[0])
     let root=[U*.46+18,-275+10*k]
     let l=[root,[65+96*k-88*q,-246-38*k],[end[0]-48+61*k,-119-34*k],end]
     let r=[root,[91+99*k-78*q,-251-28*k],[end[0]-19+66*k,-124-18*k],end]
     c.save()
     c.globalAlpha*=.82
     strand(l,r,i,.63-.19*k,.38+.14*k,-.06)
     c.restore()
    }
    let wis=s*limit(free*.7,19)
    if(near&&a>15){
    c.save();c.globalAlpha*=S((a-15)/46);taper([e+29,-103],[e+78,-10],[e+25+wis,42],[e+8+wis,71],4,ink,light+'85')
    taper([e+38,-89],[e+56,13],[e+28+wis,36],[e+15+wis,54],2.2,ink,glow+'66');c.restore()
    }
   },1)
   c.restore()
  }
  ear(m,sk.ear,sk.earY,.989+.081*A,-1)
  ear(m,sk.earFar[0],sk.earFar[1],1-S((a-2)/23),1)
  if(m){
   // Bangs have fixed roots, independently advected ends and a small
   // opening between locks. The central part is not a single flat edge.
   let angle=theta*.842
   const X=(R,q)=>R*sin(min(PI*.5,angle+q))*(1-.067*A*S((angle+q-.38)/.9))
   let limits=[-1.045,-.878,-.723,-.544,-.483,-.267,-.094,-.026,.026,.094,.267,.483,.544,.723,.878,1.045]
   let steps=[5,6,1,3,0,-3,-2,-7,-2,-3,0,3,1,6,5]
   function arc(q,i,side){
    let u=min(i,14-i),phase=q*dir,v=angle+q
    let b=sin(3.7*phase+t*2.65)
    let dx=limit(.55*sweep+.38*stiff+.1*soft*cos(u*1.76),11)+dir*b*1.5
    let sway=dx*(.63+.43*cos(v))+.7*wind(2.12,u)+2.6*dir*sin(t*2.68+phase*4)
    let lift=bounce*(.32+.085*u)+abs(sway)*.21
    let y=-67+16*abs(q)**3+steps[i]+2.9*b-lift+side*3.6*sin(q*18)+hairLift*(.97-.26*abs(q))
    let curl=sin(q*18)*2.7-4.4*q
    let x=X(174,q)
    return [[-26*A+46*sin(q),-282+6*abs(q)],
     [X(126,q)-24*A,-287+27*abs(q)],
     [X(194,q)+curl+sway*.51,-166+14*abs(q)],
     [x+curl*.6+sway+side*.46,y]]
   }
   const sideX=-113*B+72*A
   path([[sideX,-98],[sideX-18,-181,-39*A,-273,-26*A,-282],[94-19*A,-276,144,-205,135,-114],[108*B+94*A,-109],[sideX,-98]],grad(0,-282,-97,...g0))
   for(let i=0;i<15;i++){
    let q=limits[i],w=limits[i+1],u=min(i,14-i)
    let v=1-S((angle+q-1.375)/.24)
    if(v<.002)continue
    let l=arc(q-.008,i,1),r=arc(w+.008,i,-1)
    let f=sin(12*q+theta)
    if(i===7){l[3][0]+=2;r[3][0]-=2}
    c.save();c.globalAlpha*=v
    let end=blend(l[3],r[3],.50)
    path([bez(l,.85),[l[3][0]-1,l[3][1]+4],[end[0],end[1]+10,r[3][0]+1,r[3][1]+4],bez(r,.85)],'#8d343432')
    strand(l,r,u,.647+.039*cos(u*1.45)+.023*f,.65+.15*cos(u*2),-.06)
    let v0=bez(l,.68),v1=bez(l,.908)
    let splinter=limit(soft*.21+wind(3.5,u),8)
    let edgeX=l[3][0]-1.3+splinter
    if(u%3!==0){
     taper(v0,v1,[edgeX-1,l[3][1]-7],[edgeX+2,l[3][1]+6+(u%3)*2],2.85,ink,light+'44')
    }
    if(u===2||u===4||u===6){
     let Q=bez(r,.68)
     taper(Q,bez(r,.83),[r[3][0]-4,r[3][1]-12],[r[3][0]+splinter+3,r[3][1]+6],2.14,ink,light+'49')
    }
    if(u===1||u===4||u===5){
     const n=sin(q*5)*4+splinter,dest=[end[0]+n,end[1]+12+4*cos(u*2.3)]
     taper(bez(l,.7),blend(l[3],r[3],.16),[dest[0]-1,dest[1]-8],dest,4.3,g0[2],light+'44')
    }
    if(i===7)pose.pin('poni',...end)
    c.restore()
   }
   for(let s of [1,-1]){
    let near=s<0,vis=near?1:1-S((a-17)/16)
    if(vis<.005)continue
    c.save();c.globalAlpha*=S(vis/.67)
    let root=[-28*A+s*7,-282],u=near?A:sin(min(1,a/45)*PI*.5)
    let k=near?1:vis
    let X=(x,b)=>near?lerp(-x,b,u):lerp(x,169,u)
    let base=X(112,31), drift=lerp(swing*.68,near?min(swing,sk.eye(-1).x-46-base):swing*.48,S(a/18))
    let endY=lerp(-55,63-12*p,k)-bounce*.81+hairLift*.41+sin(3.78*t+1.9*s*dir)*4
    let L=[root,[X(173,-61),-267],[X(213,-31)+drift*.21,-59],[base+drift,endY]]
    let R=[root,[X(103,62),-268],[X(165,31)+drift*.43,-29],[base+drift,endY]]
    if(near){
     let guard=sk.eye(-1).x-49
     R[2][0]=min(guard,R[2][0])
     L[2][0]=min(guard-35,L[2][0])
    }
    let tip1=[base+drift,endY]
    // Three framing locks with separate tangent and tip, plus a fine wisp.
    let curves=[L,
     [root,[X(148,-2),-249],[X(199,-14)+swing*.57,-4],[base+s*18+drift*.71,endY-15]],
     [root,[X(120,31),-262],[X(188,16)+drift*.47,-13],[base+s*8+drift*.9,endY+5]],
     R]
    for(let i=0;i<3;i++){
     let l=curves[i],r=curves[i+1],E=r[3]
     let left=[...l.slice(0,3),E]
     strand(left,r,4+i,.528+.018*i,.63,-.073)
     if(i===1)fly(left,-4*s+limit(free*.24,7),3.1)
    }
    let wis=limit(.88*free+wind(3,s),23);if(near)wis=min(wis,sk.eye(-1).x-51-base)
    if(near){
    taper(bez(L,.53),[X(176,2),-75],[base+19*s+wis,33],[base-8*s+wis,endY+19],3.62,ink,light+'86')
    taper(bez(R,.62),[X(148,19),-54],[base+12*s+wis,22],[base-s*2+wis,endY+8],1.98,ink,light+'91')
    }
    pose.pin(s*dir<0?'pelipisL':'pelipisR',...tip1)
    c.restore()
   }
  }else{
   const part=132*A
   // Crown, with sweeping tapered locks and a split hairline.
   let left=-147*B-35*A,right=164-18*A+8*sin(2*theta)
   path([[left,-46],[left-11,-190,-107-42*A,-287,-19*A,-294],[113-10*A,-292,right+33,-182,right,-89-13*A+hairLift*.77],
    [lerp(111,146,A),-116+hairLift*.77,part+23*B,-125+hairLift*.8,part,-107-5*A+hairLift*.84],
    [part-63,-137,left+17,-127,left,-46]],grad(0,-285,-60,...g0),ink,1.7)
   c.save();c.clip()
   for(let i=-4;i<=4;i++){
    let x=i*30*B+part*.84,base=part+19*i*B-5*abs(i)*A
    line([[x*.35-57*A,-280],[x*.85-46*A,-237,base-39*A,-197,base,-133-abs(i)*3]],i%2?ink+'9e':light+'66',i%2?2.8:1.65)
   }
   // A few swept crown sections separate the front part from the tied hair.
   for(let s of [-1,1]){
    for(let n=0;n<4;n++){
      let ang=theta*.57+s*(n+.05)*.296
      let x=161*sin(min(PI/2,ang)),k=-67*A+61*s*sin(n*.6)
      let root=[k,-289+12*sin(.81*n)]
      let l=[root,[k+73*sin(ang),-277],[x-53*A,-228],[part+s*24*n,-121-10*n]]
      let r=[root,[k+134*sin(ang),-272],[x+36*s,-198],[part+s*24*n,-121-10*n]]
      c.save();c.globalAlpha*=.59;strand(l,r,n,.58+sin(n)*.05,.72,-.032);c.restore()
    }
   }
   c.restore()
   // A tapered lock in front of the far temple replaces the square
   // lower edge of the crown in profile.
   if(a>10){
    let fade=S((a-10)/32),q=limit(free*.56,14)
    let end=[right-5+q*.64,-59+13*B+hairLift*.8+3*sin(t*3)]
    let l=[[part-53,-264],[right+23,-249],[right+19,-140],end]
    let r=[[part-53,-264],[right+6,-254],[right-14,-163],end]
    c.save();c.globalAlpha*=fade
    strand(l,r,4,.54,.81,-.041)
    taper(bez(l,.45),[right+17,-129],[right+11+q*.8,-96],[end[0]+10+q*.37,end[1]+18],2.9,ink,'#ffe1fa89')
    c.restore()
   }
   for(let s of [1,-1]){
    let near=s<0,V=near?1:1-S((a-19)/43)
    if(V<.006)continue
    let tip=near?-72*B+43*A+.12*swing:72*B+163*A
    let outside=near?-184*B-94*A:187+15*A
    let middle=near?-141*B-8*A:155+19*A
    let start=part
    let inside=near?-92*B+73*A:96*B+159*A
    let rootY=-108-7*A+hairLift*.89
    let row=[
     [[start,rootY],[inside*.97+.25*start,-177],[inside*1.25,-75],[tip,76]],
     [[start,rootY],[middle-.13*start,-230],[middle*1.08,3],[tip+s*14,108]],
     [[start,rootY],[outside,-295],[outside-.04*start,-17],[tip+s*32,89]],
     [[start,rootY],[outside,-348],[outside-29*A,-42],[tip+s*64,55]],
     [[start,rootY],[outside,-350],[outside*1.28,-88],[outside+12*s,30]]
    ]
    if(near){
     row[0][1][0]=lerp(-73,91,A);row[0][2][0]=lerp(-122,63,A)
     row[1][1][0]=lerp(-121,16,A);row[1][2][0]=lerp(-137,0,A)
     row[2][1][0]=lerp(-153,-8,A);row[2][2][0]=lerp(-155,-39,A)
     row[3][1][0]=lerp(-163,-10,A);row[3][2][0]=lerp(-208,-85,A)
     row[4][1][0]=lerp(-167,-45,A);row[4][2][0]=lerp(-228,-112,A)
     row[4][3][0]=lerp(-181,-69,A)
    }else{
     for(let i=0;i<5;i++){
       let l=row[i],sh=sin(min(1,a/58)*PI/2)
       l[1][0]=lerp([73,121,153,163,167][i],164,sh)
       l[2][0]=lerp([122,137,155,208,228][i],157,sh)
       l[3][0]=lerp([72,86,104,136,181][i],146+i*3.5,sh)
       l[3][1]=lerp(-87+i*3.5,l[3][1]+[3,6,-9,13,4][i],V)
     }
    }
    for(let i=0;i<5;i++){
     let q=row[i],amount=V*(.89+.18*sin(i*2.4))
     let drift=limit(lerp(fringe,free,.25+.125*i)+wind(1+i*.53,s*dir*i+3),21)*amount
     q[3][0]+=drift;q[3][1]+=hairLift*.53+4*sin(3*t+i*1.8+dir*s)-bounce*(.86+i*.12)-drift*.27*s
     q[2][0]+=drift*.61;q[2][1]+=.23*abs(drift)
     q[1][0]+=limit(stiff*.56,5)*V
     if(!near){q[3][0]+=3*V;q[2][0]-=11*(1-V)}else{q[2][0]=min(q[2][0],sk.eye(-1).x-51);q[3][0]=min(q[3][0],sk.eye(-1).x-48)}
     // Use the same world-space strand on both sides of a frontal turn.
     // The outer cheek constraint must not switch sign at zero yaw.
     let share=S(a/32)
     let common=s*[92,111,130,150,181][i]+(i===4?90:108)*A+drift
     q[3][0]=lerp(common,q[3][0],share)
     let mid=s*[122,142,163,204,225][i]+A*123+drift*.48
     q[2][0]=lerp(mid,q[2][0],share)
     // Curved temple locks bend inward near the end. Keep roots and tips
     // on different response curves when the actor changes direction.
     const sw=limit(.52*free+.23*tail+wind(1.9,i*2+4*s),13)
     const reach=near?1:V
     q[2][0]+=s*[5,15,20,21,8][i]*reach+limit(.17*fringe,5)
     q[2][1]+=[12,4,-9,12,5][i]*reach
     q[3][0]-=s*[9,8,10,14,6][i]*reach
     q[3][0]+=sw*(.52+i*.065)*reach
     q[3][1]+=[14,-6,12,18,7][i]*reach
     if(near){
       const push=o.clearTemple||0
       q[3][0]-=(push*(18+i*2.5)+6)*S(a/17)
       q[3][1]-=push*(18+2.3*i)*S(a/17)
       q[2][0]-=11*push*S(a/17)
       q[3][0]=min(q[3][0],sk.eye(-1).x-29)
       q[2][0]=min(q[2][0],sk.eye(-1).x-52)
     }else{
       let drape=S((a-20)/30)
       q[3][0]=lerp(q[3][0],sk.outline[3].at(-2)+1+i*3.15+sw*.23,drape)
       q[2][0]=lerp(q[2][0],164+i*1.5,drape*.68)
     }
    }
    c.save();c.globalAlpha*=S(V/.43)
    if(near||a<42){
     c.save();if(!near)c.globalAlpha*=1-S((a-17)/25)
     let x=row[0],e=x[3]
     path([x[0],[...x[1],...x[2],...e],[e[0]-s*9,e[1]-13,x[2][0]-s*9,x[2][1]-12,x[1][0]*.18+x[0][0]*.82,x[0][1]+10]],
       grad(0,-124,84,'#82334625','#96404531','#a8646322'));c.restore()
    }
    for(let i=3;i>=0;i--){
     let x=row[i],y=row[i+1],k=.514-.032*i+.024*sin(2.3*i+theta)+.012*sin(t*3)+dip*.056
     let z=y.map((v,j)=>j<3?v:x[3])
     strand(x,z,i,k,.95-i*.087,-.042)
     // Broken specular streaks wrap around each lock, with a finer cool edge.
     let L=(u,v)=>blend(bez(x,u),bez(z,u),v)
     let h=k+.018*cos(i*1.42)
     let hue=i<2?'#f7c0ff95':'#c98cf297'
     taper(L(h-.053,.03),L(h-.002,.27),L(h+.02,.61),L(h-.013,.96),2.32*s,hue)
     taper(L(.14,.35),L(.29,.38),L(.58,.39),L(.88,.48),1.1*s,'#b784b741')
     taper(L(h+.13,.07),L(h+.06,.076),L(h,.095),L(h-.11,.12),1.02*s,'#ffd0fe8c')
     if(i<3){
       c.save();c.globalAlpha*=near?1:V
       const q=x[3],d=limit(free*.62+sin(3*t+i)*2,16),dy=[9,18,5][i]
       taper(bez(x,.49),[x[2][0]+s*4,x[2][1]+13],[q[0]+19*s+d*.52,q[1]-31],[q[0]-9*s+d*.7,q[1]+dy],3.5*s,ink,'#dbadeb7d')
       c.restore()
     }
    }
    for(let i of [0,2]){
      let v=row[i],tip=v[3]
      let q=bez(v,.72)
      path([q,[...bez(v,.85),tip[0]+s*3,tip[1]-5,tip[0]-s*3,tip[1]+7],[tip[0]+s*8,tip[1]-3,...bez(v,.9),q[0],q[1]]],ink+'bc')
    }
    // Fine short hairs sweep out of the central part over the hairline.
    c.save();c.globalAlpha*=(1-S((a-17)/57))*(1-S(dip/.11))
    for(let i=0;i<5;i++){
     let x=start+s*(i*6+1+sin(2*i+s*dir)),y=rootY-i*2.45-2.8+2*sin(2.5*i+s*dir),dl=limit(.22*fringe+wind(1.5,i),6)
     path([[x+10*s,y-14],[x+s*7,y-9,x+dl+4*s,y+(i%2)*2-2],[x+3*s+dl,y-8,x+2*s,y-15]],i%2?g0[2]:ink)
    }
    c.restore()
    let r=row[0],ee=r[3],b=limit(free,26)
    let wis=limit(.69*free+wind(4.9,s*dir+2),22)
    let anchor=bez(row[0],.32)
    let onEye=near?min(ee[0]+5+wis,sk.eye(-1).x-33):ee[0]+wis-5
    let tipY=ee[1]+15+wis*.25; if(!near)c.globalAlpha*=1-S((a-21)/16)
    taper(anchor,[r[2][0]+3*s,-95],[onEye+17*s,47],[onEye-6*s,tipY],-s*5,ink,light+'72')
    taper(bez(row[2],.48),[row[2][2][0]+s*8,-41],[row[2][3][0]+wis,67],[row[2][3][0]+wis-6*s,ee[1]+29],-s*3.4,ink,light+'48')
    c.save();c.globalAlpha*=S(a/16)
    let cx=ee[0]-10*s+limit(.38*b,11)
    let point=[cx,ee[1]+13]
    if(near)taper(bez(r,.4),bez(r,.67),[ee[0]+b*.2,ee[1]-13],[ee[0]-4*s,ee[1]+5],2.3,ink,light+'4b')
    let h=row[2],end=h[3]
    if(near)taper(bez(h,.59),[h[2][0],-86],[end[0]+17*s+b*.32,66],[end[0]+b*.57,end[1]+23],2.96,ink,glow+'54')
    c.restore();pose.pin(s*dir<0?'pelipisL':'pelipisR',...r[3])
    c.restore()
   }
  }
 }

 return paintHair
}
