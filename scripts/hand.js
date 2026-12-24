// Finger FK in local palm coordinates. +Z points toward camera.
// Joint order is thumb, index, middle, ring, little finger.
function articulateHand(c,type,pose,layer=()=>true){
 const {min,max,abs,sin,cos,PI,hypot}=Math,rad=PI/180
 const sat=a=>max(0,min(1,a))
 const glove=type==='Night',bronze=type==='Emerald'
 const [outline,shade,edge,skin,high,nail,crease]=glove?['#100b1d','#191222','#4a3557','#2d223a','#8a709a','#453650','#150d1e']:
 bronze?['#672f20','#ae5636','#db8853','#f29e61','#ffd69e','#ffbf93','#a04b2e']:
 (pose.mao?['#6f4037','#be7d65','#eaac8e','#f9cfb8','#fff4df','#ffe1c9','#b37360']:['#69373a','#af665c','#de9e90','#efc2b3','#fff2df','#ffdfd5','#a36056'])
 const k=pose.values.map(sat),spread=pose.spread??1
 const yaw=(pose.yaw||0)*rad,roll=(pose.tilt||0)*rad
 function map(x,y,z){
  const q=x*cos(yaw)+z*sin(yaw),Z=z*cos(yaw)-x*sin(yaw)
  let X=q,Y=y*cos(roll)-Z*sin(roll),D=Z*cos(roll)+y*sin(roll)
  const scale=500/(500-D)
  return [X*scale,Y*scale,D]
 }
 function blob(points,color,stroke='',lw=1){
  c.beginPath()
  for(let pt of points){
   const [x,y,X,Y,a,b]=pt
   if(pt.length===2)c.lineTo(x,y)
   if(pt.length===4)c.quadraticCurveTo(x,y,X,Y)
   if(pt.length===6)c.bezierCurveTo(x,y,X,Y,a,b)
  }
  c.closePath()
  if(color){c.fillStyle=color;c.fill()}
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
 }
 function ramp(x,y,X,Y,colors){
  const g=c.createLinearGradient(x,y,X,Y)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 const line=(pts,col,w)=>{
  c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 const mark=(x,y,rx,ry,col,a=0)=>{
  c.beginPath();c.ellipse(x,y,rx,ry,a,0,PI*2);c.fillStyle=col;c.fill()
 }
 c.save();c.lineCap='round';c.lineJoin='round'
  // A tapered contour follows each bone. The intermediate joints retain their width as the tip curls.
 function contour(a,r,key,back){
  const widths=key===0?[1.24,1.06,.924,.73]:[1.06,.942,.854,.718]
  const nodes=a.map(([x,y],i)=>{
   const [x0,y0]=a[max(i-1,0)],[x1,y1]=a[min(i+1,3)],l=hypot(x1-x0,y1-y0)||1
   const vx=(x1-x0)/l,vy=(y1-y0)/l,R=widths[i]*r
   return {x,y,vx,vy,R,at:(d,t=0)=>[x+R*(-vy*d+vx*t),y+R*(vx*d+vy*t)]}
  })
  let [a0,b,d,e]=nodes
  function profile(w=1){
    return [a0.at(-w,-.19),[...a0.at(-w,.84),...b.at(-w,-.64),...b.at(-w)],
     [...b.at(-w,.47),...d.at(-w,-.49),...d.at(-w)],
     [...d.at(-w,.64),...e.at(-w,-.52),...e.at(-w)],
     [...e.at(-.96*w,1.26),...e.at(.71*w,1.34),...e.at(w)],
     [...e.at(w,-.58),...d.at(w,.72),...d.at(w)],
     [...d.at(w,-.57),...b.at(1.07*w,.31),...b.at(w)],
     [...b.at(w,-.5),...a0.at(w,.64),...a0.at(w,-.16)],
     [...a0.at(.71*w,-.51),...a0.at(-.76*w,-.51),...a0.at(-w,-.19)]]
  }
  let gl=glove
  let wash=ramp(...b.at(-1.3),...b.at(1.33),gl?['#735a82','#473252','#392741','#2d213b','#171124']:[skin,nail,skin,skin,edge])
  blob(profile(1),wash,outline,gl?.87:.82)
  c.save();c.clip()
  blob([a0.at(.58),[...b.at(.45),...d.at(.72),...e.at(.31,.52)],e.at(1.5,1),d.at(1.9),b.at(1.88),a0.at(1.8)],edge+'b6')
  blob([a0.at(-1),[...b.at(-.71),...d.at(-.92),...e.at(-.94)],[...d.at(-.61),...b.at(-.84),...a0.at(-.38)]],high+'99')
  for(let m of [b,d]){
   blob([m.at(-.78,-.16),[...m.at(-.3,.16),...m.at(.24,-.14),...m.at(.72,-.13)],[...m.at(.42,-.04),...m.at(.01,.29),...m.at(-.78,-.16)]],crease+'ad')
   blob([m.at(-.72,.02),[...m.at(-.2,.28),...m.at(.52,.02)],m.at(-.23,.14)],high+'be')
  }
  if(back&&!gl)blob([e.at(-.63,-.73),[...e.at(-.84,.62),...e.at(.64,.92),...e.at(.64,-.41)],[...e.at(.41,-1.08),...e.at(-.47,-1.14),...e.at(-.63,-.73)]],nail,shade,.43)
  c.restore()
 }
 function finger(a,r,knuckle=0,back=false){
   const axis=h=>Math.atan2(a[h+1][1]-a[h][1],a[h+1][0]-a[h][0])
   if((pose.role&&(!back||knuckle<2||! (pose.role==='pinch')))||(!pose.role&&cos(axis(0)-axis(2))>-.18&&hypot(a[0][0]-a[3][0],a[0][1]-a[3][1])>21)){
     contour(a,r,knuckle,back);return
   }
   const widths=[1.11,.987,.88,.735]
   if(knuckle===0){widths[0]=1.24;widths[1]=1.07;widths[3]=.826}
   for(let h=0;h<3;h++){
    let [x,y]=a[h],[X,Y]=a[h+1],len=hypot(X-x,Y-y)
    let r0=r*widths[h],r1=r*widths[h+1]
    let bend=h<1?0:Math.atan2(Y-y,X-x)-Math.atan2(y-a[h-1][1],x-a[h-1][0])
    if(len<.4)continue
    c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
    let tip=h===2,sgn=cos(Math.atan2(Y-y,X-x)+PI*.5)>=0?1:-1
    let start=h===0?-.48*r0:-.17*r0
    let base=[[start,-r0],[len*.33,-r0*.92,len*.66,-r1*1.01,len,-r1]]
    const finish=tip?[len+r1*1.35,-r1*.86,len+r1*1.29,r1*.89,len,r1]:[len+r1*1.24,-r1,len+1.24*r1,r1,len,r1]
    base.push(finish,[len*.78,r1*1.18,len*.28,r0*.93,start,r0],[start-r0*.86,r0*.69,start-r0*.74,-r0*.86,start,-r0])
    let dark=glove?'#211728':edge,mid=glove?'#392741':skin,pale=glove?'#736281':nail
    const wash=ramp(0,-r0*sgn,0,r0*sgn,back?[edge,dark,skin,mid,edge,shade]:[high,pale,skin,skin,mid,dark,edge])
    blob(base,wash,outline,glove?.96:.91)
    if(h>0&&cos(bend)>.2)mark(-.5,0,r0*.73,r0*.91,wash)
    if(len>4){
      let v=-sgn*r0
      blob([[.8,v*.66],[len*.28,v*.98,len*.82,v*.74,len*.94,v*.57],[len*.58,v*.65,2,v*.43]],high+'80')
      blob([[len*.11,-v*.53],[len*.57,-v*.42,len*.82,-v*.68],[len*.57,-v*.54,len*.3,-v*.7]],shade+'bb')
      if(h===1||!tip){
       let p=len-r1*.46
       blob([[p-1.6,-r1*.71],[p,r1*.03,p-1.5,r1*.66],[p+1.61,r1*.28,p+.18,-r1*.18,p-1.6,-r1*.71]],crease+'bd')
      }
      if(tip&&!glove&&(back||cos(bend)<.43)){
        let l=min(.69*len,r1*1.43)
        blob([[len-l,-r1*.55],[len-l*.3,-r1*.8,len+r1*.39,-r1*.64],[len+r1*.72,0,len+r1*.32,r1*.56],[len-l*.84,r1*.75,len-l,r1*.45]],nail,shade,.4)
        mark(len-l*.12,-r1*.38,l*.38,.61,high)
      }
    }
    c.restore()
   }
 }
 // Side-on pinch and receiving gestures for Cid. The top and lower hands have different axes of flexion.
 function weaveHand(){
  const top=pose.role==='pinch',s=pose.squeeze||0,tip=[],tick=pose.time
  const d=sin(tick*.196),b=cos(tick*.157)
  const light='#ffcfab',deep='#a45043'
  const part=(id,joints,w,turned)=>{tip[id]=joints[3];if(layer('finger'+id))finger(joints,w,id,turned)}
  let z=top?(-4*d+6*s):3*d
  if(top){
   part(0,[[-17,-27],[-36,-53+z],[-40,-76+z],[-31+7*k[0],-101+z+4*k[0]]],8.3,false)
  }else{
   part(0,[[-17,-30],[-38,-40],[-44+3*d,-59],[-45+10*s,-74-5*b]],8.45,false)
  }
  if(layer('palm')){
   blob([[-17,4],[-16,-11,-28,-22,-25,-40],[-24,-52,-20,-69,-14,-72],[-6,-78,11,-69,20,-61],[32,-42,20,-17,17,-7],[17,4],[10,9,-10,9,-17,4]],ramp(-28,-16,24,-34,[shade,edge,skin,light,skin,edge]),outline,1.16)
   blob([[-23,-45],[-27,-39,-20,-22,-12,-18],[-15,-26,-12,-42,-23,-45]],edge)
   blob([[15,-11],[14,-24,17,-40,20,-54],[27,-41,17,-20,15,-11]],shade+'8a')
   blob([[-15,-4],[2,0,16,-4],[16,4],[10,8,-11,8,-16,4]],ramp(0,-5,0,7,[skin,skin,edge]))
   blob([[-17,-41],[-7,-39,-3,-29,-4,-21],[-7,-31,-11,-39,-17,-41]],deep+'ab')
   blob([[-18,-49],[0,-54,16,-42],[1,-51,-18,-49]],deep+'af')
   if(!top)blob([[-23,-25],[-29,-33,-38,-38,-42,-40],[-32,-51,-21,-48,-8,-34],[-3,-27,-12,-14,-23,-25]],ramp(-33,-32,-14,-37,[edge,light,skin]))
  }
  if(top){
    part(1,[[-16,-60],[-16+2*b,-88],[-23+4*s,-105+z*.3],[-32+5*s,-115+7*k[1]+z*.5]],6.85,true)
    for(let j=2;j<=4;j++){
     let q=(j-2)*11.5,move=(k[j]-.4)*12+sin(tick*.22-j)*2
     part(j,[[-9+q,-57+q*.33],[-6+q,-80+q*.43+move],[-19+q,-82+move+q*.47],[-23+q,-67+move+q*.43]],7.52-(j-2)*.79,true)
    }
    blob([[-14,-26],[-9,-51,11,-33,19,-59],[20,-43,12,-23,-14,-26]],light+'75')
  }else{
    for(let j=1;j<=4;j++){
      const u=j-1,q=u*11.1,v=4*sin(.134*tick-j*.53)+8*k[j],bend=7*s+v*.38
      part(j,[[-16+q,-62+4*u],[-10+q+v*.32,-88+5*u+v*.35],[-20+q-bend,-105+u*6.1+v*.48],[-34+q-1.35*bend,-113+u*7.7+v+7*s]],7.04-u*.41,true)
    }
    blob([[-23,-58],[0,-58,8,-48,24,-56],[21,-44,9,-40,-23,-58]],skin)
  }
  return tip
 }
 if(pose.role){
   let pts=weaveHand();c.restore();return pts
 }

 const joints=[],bases=[[-21,-63],[-7,-66],[7,-64],[20.5,-59]]
 const splay=[-12,-2,8,19],len=[[24,17,13],[26,19,15],[24,18,13],[19,13,10]],radii=[6.79,7.03,6.6,5.85]
 const pts=[]
 for(let j=0;j<4;j++){
   let [x,y]=bases[j],z=0,K=k[j+1],phi=(splay[j]*spread*(1-.97*K)+(-1.3+j*.4)*K)*rad
   const ang=[K*1.35,1.38*K+1.57*sat(K*1.27-.03),1.46*K+1.64*sat(K*1.34-.12)+.98*sat(K*1.51-.38)]
   let a=[map(x,y,z)]
   for(let h=0;h<3;h++){
     let l=len[j][h],v=ang[h]
     x+=sin(phi)*cos(v)*l;y-=cos(phi)*cos(v)*l;z+=sin(v)*l
     a.push(map(x,y,z))
   }
   joints.push(a)
   pts.push({key:j+1,a,r:radii[j],curl:K})
 }
 if(pose.measureIndex){c.restore();return joints[0][3]}
 function digit({key,a,r,curl}){
   if(!layer('finger'+key))return
   finger(a,r,key,curl>.48)
 }
 if(layer('palm')){
  c.save();c.transform(cos(yaw),sin(yaw)*sin(roll),0,cos(roll),0,0)
  const palm=[[-17,4],[-17,-7,-29,-15,-31,-31],[-32,-44,-28,-62],[-12,-68,11,-68,27,-60],[32,-26,25,-20,17,-6],[17,4],[11,9,-11,9,-17,4]]
  if(pose.sleeve){
   // Express the forearm axis in the same coordinates as the palm.
   // Project back through pronation before constructing the two Béziers.
   const {angle,unit}=pose.sleeve
   function axis(u,v){
    let x=(u*cos(angle)-v*sin(angle))/unit/cos(yaw)
    let y=((v*cos(angle)+u*sin(angle))/unit-x*sin(yaw)*sin(roll))/cos(roll)
    return [x,y]
   }
   let left=axis(-37,58),right=axis(37,58)
   let palmSkin=[left,[...axis(-35,32),-18,6,-19,-3],
    [-22,-11,-30,-17,-31,-31],[-32,-44,-28,-62],[-12,-68,11,-68,27,-60],
    [32,-27,23,-18,19,-5],[17.5,4,...axis(35,31),...right]]
   blob(palmSkin,ramp(-33,-17,34,-23,[edge,skin,skin,skin,edge]),outline,1.08)
   c.save();c.clip()
   blob([[17,-11],[17,-2,...axis(30,24),...axis(25,57)],axis(49,56),[35,-26]],shade+'5b')
   blob([[-21,-12],[-18,4,...axis(-25,22),...axis(-23,54)],axis(-42,59),[-21,-12]],high+'6b')
   blob([[-8,-7],[-3,-5,7,-5,12,-9],[9,-5,3,-4,-8,-7]],crease+'68')
   let a=axis(0,4),b=axis(0,45)
   c.fillStyle=ramp(...a,...b,[shade+'00',shade+'32',shade+'bc'])
   c.fillRect(-100,-24,200,140)
   c.restore()
  }else blob(palm,ramp(-33,-17,34,-23,[edge,skin,skin,skin,edge]),outline,1.48)
  blob([[-29,-49],[-25,-23,-8,-35,-5,-12],[-18,-23,-29,-12,-29,-49]],edge)
  blob([[-29,-53],[-15,-60,20,-56,28,-42],[6,-56,-10,-51,-29,-53]],crease+'8c')
  blob([[-25,-47],[-11,-47,4,-39,7,-19],[3,-43,-17,-46,-25,-47]],crease+'af')
  blob([[26,-54],[28,-26,21,-12,12,-8],[17,-19,27,-42,26,-54]],shade+'80')
  blob([[-23,-40],[-14,-35,-6,-30,-7,-23],[-25,-36]],high+'88')
  if(!glove&&!pose.sleeve){
    blob([[-16.4,-4],[-8,-.3,10,1,16.4,-3],[16.4,3.8],[10,8,-10,8,-16.4,3.8]],ramp(0,-4,0,9,[skin,edge,shade]))
    blob([[-14,-9],[3,-3,10,-9],[5,-2,-14,-9]],crease+'7a')
  }
  if(glove){
    blob([[-29,-52],[-21,-61,19,-60,27,-53],[23,-43,20,-40,13,-34],[-8,-41,-22,-35,-29,-52]],ramp(0,-58,1,-36,['#191326','#402e48','#261930']))
    blob([[-25,-52],[-18,-44,-7,-41,6,-41],[-7,-43,-17,-47,-25,-52]],'#948098')
    blob([[-27,-48],[-11,-43,13,-28,19,-21],[-5,-37,-18,-23,-27,-48]],'#160f22')
    blob([[-16,-26],[0,-33,6,-28,19,-30],[-2,-24,-11,-30,-16,-26]],'#835d91')
    blob([[-17,-14],[-4,-9,9,-21,20,-18],[16,-17,-1,-7,-17,-14]],'#0c0818')
    blob([[-18,-9],[2,-2,18,-9],[19,4],[3,9,-19,4]],ramp(-19,-2,19,4,[edge,shade,edge]),outline,1)
    blob([[-26,-53],[-11,-47,4,-49,20,-39],[-4,-43,-6,-44,-26,-53]],high+'68')
  }
  c.restore()
 }
 pts.sort((a,b)=>a.a[2][2]-b.a[2][2]).forEach(digit)
 if(layer('palm')){
  // The soft web connects the four metacarpals below the first knuckles.
  c.save()
  c.transform(cos(yaw),sin(yaw)*sin(roll),0,cos(roll),0,0)
  if(Math.max(...k.slice(1))<.57 || k[1]<.23){
   for(let j=0;j<4;j++){
    if(k[1+j]>.5||!layer('finger'+(1+j)))continue
    const [x,y]=bases[j],d=radii[j]-.25
    blob([[x-d+.8,y+1],[x-d*.62,y-4,x+d-1,y+2],[x+d-.2,y+9],[x-d+.6,y+9]],ramp(x-d,y+1,x+d,y+3,[edge,skin,skin,skin,edge]))
    blob([[x-d+.9,y+4],[x+2,y+6,x+d-.6,y+2],[x+2,y+7,x-d+.9,y+4]],crease+'98')
   }
  }
  c.restore()
 }
 let thumb=k[0],p=[map(-20,-24,3)],X=-20,Y=-24,Z=3
 let theta=[-51+34*thumb,-39+89*thumb,-17+102*thumb]
 for(let j=0;j<3;j++){
  let L=[20,18,14][j],a=theta[j]*rad,b=thumb*[.78,.63,.22][j]
  X+=L*sin(a)*cos(b);Y-=L*cos(a)*cos(b);Z+=L*sin(b)
  p.push(map(X,Y,Z))
 }
 digit({key:0,a:p,r:8.15,curl:thumb*.68})
 if(layer('palm')){
   const X=p[0][0],Y=p[0][1]
   mark(X+3,Y+2,11.55,12,skin,-.26)
   blob([[X-7,Y-7],[X+8,Y-11,X+15,Y+4],[X+10,Y-4,X-1,Y-5,X-7,Y-7]],crease+'a1')
   blob([[X-5,Y-4],[X+2,Y-4,X+10,Y+5],[X-2,Y+1]],high+'93')
 }
 c.restore()
 return [p[3],...joints.map(v=>v[3])]
}
if(typeof module==='object')module.exports=articulateHand
