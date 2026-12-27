// Satu Nama • facial controls and secondary motion. Local origin at the bridge of the nose.
const headConstruction=require('./bidang.cjs')
const proportions=require('./patokan.cjs')
const volume=require('./volume.cjs')
const hand=require('./hand.js')
const {cos,sin,PI,abs,max,min,exp}=Math
const sat=x=>min(1,max(0,x)),S=x=>sat(x)**2*(3-2*sat(x)),lerp=(a,b,t)=>a+(b-a)*t
module.exports=function actorKit(c,art){
 function loc(x,y,z,r,fn,sy=z){c.save();c.translate(x,y);c.rotate(r);c.scale(z,sy);fn();c.restore()}
 function grad(x,y,Y,...cols){let g=c.createLinearGradient(x,y,x,Y);cols.forEach((u,i)=>g.addColorStop(i/(cols.length-1),u));return g}
 function dot(x,y,a,b,col,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,PI*2);c.fillStyle=col;c.fill()}
 function path(pts,fill,stroke,width=1){
 c.beginPath();for(const a of pts){if(a.length===2)c.lineTo(...a);if(a.length===4)c.quadraticCurveTo(...a);if(a.length===6)c.bezierCurveTo(...a)}
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 const line=(pts,col,w)=>path(pts,null,col,w)
 // Eye coordinates run from inner to outer corner. The upper lid follows the iris late.
 const detail=require('./ekspresi.cjs')({c,loc,path,line,dot,grad})
 function eye(m,s,o){
 if(!m)return detail.eye(s,o)
 const {look,pitch,smile,shock,worry,blink,side,focus,shy,flat=0}=o
 const ink=m?'#211729':'#2d1828',rim=m?'#693b3a':'#773c3a',semi='#9b5a4895'
 const w=m?37.8:36.2
 let narrow=sat(flat),joy=sat(o.joy||0)
 let q=1-sat(blink),widen=sat(shock)
 const H=(m?27.7:11.2)*(1-.09*smile-.13*focus+.13*widen)
 const h=H*(1-.54*narrow)*(1-.10*o.profile),top=-h*.97+.5*pitch
 const base=(m?24:10.7)*(1-.16*o.profile)+widen*(m?1.7:1.1)-.8*smile
 const lidcurve=(m?1:0)+worry*3-focus*3-shock*1.5
 let center=0
 loc(center,0,s*o.foreshorten,-s*((m?.011:.075)+.044*focus-.05*worry),()=>{
 let cy=(m?0:-.35)+pitch*(m?5.2:3.1)+2.3*narrow
 let cx=-1.4+look*(m?9.9:8.7)*s-o.profile*(m?3.2:7.5)+(s>0&&!m?-4.8*S((o.profile-.08)/.37):0),rt=(m?25.45:14.8)
 const close=(m?12:6)-joy*22
 const inside=lerp(3,m?6:4,q),outside=lerp(-1,lidcurve-3,q)
 const H1=lerp(close,top-11+7*narrow-(m?4:-2),q)
 const H2=lerp(close,top-13+6*narrow,q)
 let C1=lerp(-w*.36,-w*(.82-.124*narrow),q),C2=lerp(w*.42,w*.60,q)
 let L=[[-w,inside],[C1,H1,C2,H2,w,outside]]
 const B1=lerp(close,base*1.37,q),B2=lerp(close,base*1.1,q)
 if(q>.032){
  c.save()
  path([...L,[C2,B1,C1,B2,-w,inside]],grad(0,top,base,'#b99ca9','#fffafb','#fffdf8'));c.clip()
  loc(cx,cy,rt/o.foreshorten,0,()=>{
   // Keep the globe aligned to the skull while the eyelid flexes.

   dot(0,0,1,1.082,'#1e1934')
   dot(0,0,.905,1.002,grad(0,-1,.98,...(m?['#12152f','#26204e','#59419a','#7c91df','#70d9ee']:['#170e28','#392042','#794468','#d674ae'])))
   for(let i=0;i<17;i++){
    let a=.26+.162*i;line([[.49*cos(a),.59*sin(a)],[.841*cos(a),.935*sin(a)]],i%2?'#ffeeff47':'#b78acf6e',.038)
   }
   dot(.01,-.04,.408,.64,'#181332');dot(0,-.05,.28,.49,'#120d24')
   dot(.01,.84,.33,.082,'#f1faffaf')
   dot(-.39*s*o.dir,-.39,.228,.231,'#fff');dot(.48*s*o.dir,.34,.121,.136,'#ffffff');dot(-.66*s*o.dir,-.14,.067,.065,'white')
  },rt)
  c.fillStyle=grad(0,top,base*.17,'#301a316c','#24193300');c.fillRect(-48,-40,96,80);c.restore()
  const Y=lerp(close*.75,base*.77,q)
  line([[w*.943,outside+2],[w*.68,Y+.2,2,Y]],rim,m?1.37:1.04)
  if(m&&q>.75){line([[32,base*.37*q+2],[34,base*.37*q+6]],rim,1.2)}
 }
 const width=(m?8.7:5.3)*(.67+.33*q)
 path([...L,[w+3.1,outside-.9,w+9,outside-6.4],[w+1,outside-5.4,w-.3,outside-6.2],[C2,H2-width,C1,H1-width*.72,-w,inside]],ink)
 line(L,ink,1.48)
 if(m&&q>.25)path([[w-11,outside-6],[w-1,outside-9,w+2,outside-12],[w+1,outside-6,w-4,outside-3]],ink)
 let crease=lerp(-5,top,q*.84+.14)-8
 line([[-w*.7,crease+7],[-w*.18,crease-8,w*.54,crease+1]],semi,1.32)
 let br=(m?-43:-31)-shock*6+focus*3+5*narrow
 let a=br+focus*7-worry*8-(s*o.dir<0?shy*4:0),b=br-6*focus+10*worry+narrow*2
 path([[-35,a],[-12,br-7,22,b-10,41,b-3],[22,b-4,-6,br-1,-31,a+(m?2.65:4.4)]],m?'#363034':'#392431')
 if(shy>.12){c.save();c.globalAlpha*=shy;for(let i=0;i<5;i++)line([[10+i*6,31],[7+i*6,37]],'#be53416f',1.28);c.restore()}
 },1)
 }
 function mouth(m,o){
 let {talk,side,smile,worry,shock}=o, w=(m?14:27)*(1-.32*shock+.16*smile), b=6*smile-3*worry, h=talk*12.5+shock*5.5
 loc(0,m?95:131,1,.026*side,()=>{
 if(h>1.5){path([[-w,-b],[-w*.36,2-h*.47,w*.44,2-h*.45,w,-b],[w*.5,b+1.37*h,-w*.5,b+1.44*h,-w,-b]],'#792f3c','#542131',1.6)
 if(h>6){path([[-w*.64,h*.58],[0,h*.18,w*.61,h*.56],[0,h*1.1,-w*.64,h*.58]],'#ed8884')
 path([[-w*.88,-b],[-w*.43,1-h*.42,w*.45,1-h*.4,w*.86,-b],[w*.51,3,w*-.54,3,-w*.88,-b]],'#fff6ed')}
 }else line([[-w,-b],[-w*.4,b+1,w*.32,b+1,w,-b]],'#713639',2.28)
 line([[-6,11+h],[0,12+h,6,10+h]],'#ae5f525c',1.4)
 })
 }

 // The elbow is on the intersection circle of two spheres. The elbow pole
 // points down and outside the rib cage, even when the hand comes toward the face.
 const sub=(a,b)=>a.map((x,k)=>x-b[k]),add=(a,b)=>a.map((x,k)=>x+b[k]),mul=(a,f)=>a.map(x=>x*f)
 const dp=(a,b)=>a.reduce((v,x,k)=>v+x*b[k],0)
 function unit(v){return mul(v,1/(Math.hypot(...v)||1))}
 function solve(S,W,s,m,o){
  const L=(m?412:447)*o.unit,R=(m?393:413)*o.unit
  let q=sub(W,S),D=Math.hypot(...q),n=unit(q)
  let pole=[s*(.105+.086*(o.accent||0))-.072*sin(o.torso),1,-.123-.046*o.arm],bend=unit(sub(pole,mul(n,dp(pole,n))))
  let x=(D*D+L*L-R*R)/(2*D),r=Math.sqrt(max(0,L*L-x*x))
  return add(add(S,mul(n,x)),mul(bend,r))
 }
 function arm(s,m,o,im,t,sh,chin,pins){
  let active=o.handSide===s&&o.arm>0
  let a=active?o.arm:0,near=o.gesture==='chin'||o.gesture==='cheek',point=o.gesture==='point'
  let bank=sin(o.torso),arc=sin(PI*a),open=S((a-.12)/.79)
  let hit=o.accent||0,dt=o.gestureTime||0
  const pulse=(delay,width)=>sin(PI*sat((dt-delay)/width))**2
  let relax=point?pulse(1.22,.52):pulse(1.1,.64)
  let flick=hit-.66*relax,follow=.065*(sh[0]-s*(m?254:308))
  const targetX=near?chin[0]+s*87:s*(point?(m?178:189):174)+bank*69+o.bank*37+sin(t*3.4)*5+follow+s*(point?13:20)*flick
  const targetY=near?chin[1]+166:(point?324:337)+4*sin(3*t)+.19*(sh[1]-270)+o.nod*5-(point?18:26)*hit+12*relax
  let rest=[sh[0]+s*74,sh[1]+(m?761:821),sh[2]+84]
  let wrist=[lerp(rest[0],targetX,a)-s*(29+12*(1-a))*arc,lerp(rest[1],targetY,a)-17*arc,lerp(rest[2],near?208:254,a)+281*arc]
  let Z=(m?1.58:near?1.79:1.685)*(1+.061*arc+.016*hit)*o.unit
  let k=point?[.53,.034,.91,.92,.97]:near?[.63,.38,.77,.84,.91]:[.155,.107,.155,.219,.28]
  let values=k.map((q,i)=>{
   let release=S((a-.16-.056*i)/.598)
   let settle=pulse(.64+.062*i,.425)-.42*pulse(1.21+.044*i,.565)
   let shift=near?[.067,-.044,.061,.068,.031][i]*relax:point?[.09,-.03,.046,.077,.02][i]*settle:[.075,-.078,-.068,-.067,-.097][i]*settle
   let bend=.034*sin(t*3.52-i*.93)+shift+.028*sin(5.8*dt-i*.36)*relax
   return sat(lerp(.746+.056*sin(i*2),q+bend,release))
  })
  let roll=near?31+3*relax:16+5*sin(2*t)+9*arc-7*hit,spread=.73+.13*sin(t*2.35)+.19*hit
  // During contact the wrist follows the fingertip. Solve the endpoint
  // after the individual phalanges bend, before the two-bone elbow solve.
  const settle=s*(near?-.48:point?.062:.12)+.04*sin(t*3.5)+.061*o.lag+s*(near?.041*relax:.102*flick)
  if(o.gesture==='cheek'&&pins.luka){
   let v=o.touch??.82
   chin=[lerp(pins.ujung[0],pins.bawah[0],v)-3,lerp(pins.ujung[1],pins.bawah[1],v)+5]
  }
  if(near && a>.76){
    let [ix,iy]=hand(c,'skin',{values,yaw:roll,tilt:7-6*a,spread,measureIndex:true})
    let weight=S((a-.76)/.24)
    let tx=chin[0]-s*3.2+Z*(s*ix*cos(settle)+iy*sin(settle))
    let ty=chin[1]+1.8+Z*(s*ix*sin(settle)-iy*cos(settle))
    wrist[0]+=weight*(tx-targetX)
    wrist[1]+=weight*(ty-targetY)
  }
  let elbow=solve(sh,wrist,s,m,o),name=s===1?'R':'L'
  pins['bahu'+name]=sh
  pins['siku'+name]=elbow
  pins['tangan'+name]=wrist
  if(!active)return
  let [x,y]=wrist,len=Math.hypot(x-elbow[0],y-elbow[1])
  let A=Math.atan2(x-elbow[0],elbow[1]-y)
  // In a foreshortened lift the dropped cloth still hangs below the elbow.
  let hang=S((elbow[1]-y+35)/282)
  A=lerp(-s*.27,A,hang)
  let twist=settle
  twist=lerp(A*.67,twist,open)+s*.132*arc
  let tips
  const R=m?55:54,H=14+6*arc+hit*2,D=m?18:19
  let sky=m?'#d1eaaa':'#b6a0da',inn=m?'#183230':'#110e24',rim=m?'#325338':'#241632'
  // Register the textured sleeve at the ellipsoidal opening. The shear
  // recentres the cloth on the elbow while retaining the embroidery.
  loc(x,y,1,A,()=>{
   let drop=lerp(322,len,hang),L=max(281,drop)+191
   let sx=m?.856:1.056,sy=(L-D)/(m?550:534)
   c.save()
   c.beginPath();c.rect(-400,D+5,800,L+200);c.clip()
   c.translate(0,D)
   c.transform(sx,0,((m?10:54)+13*sin(2.9*t-1)+22*arc-16*hit)/540,sy,0,0)
   if(m)c.drawImage(im,168,628,296,620,-160,-49,296,620)
   else c.drawImage(im,108,628,416,614,-258,-53,416,614)
   c.restore()
   dot(0,D,R+1,H+2,rim)
   dot(0,D,R,H,grad(0,D-H,D+H,inn,m?'#315050':'#382946'))
   line([[-R,D],[-R,D-1.31*H,R,D-1.31*H,R,D]],sky,1.6)
  })

  loc(x,y,-s*Z,twist,()=>{
   tips=hand(c,'skin',{values,yaw:roll,mao:m,tilt:7-6*a,spread,sleeve:{angle:-s*(A-twist),unit:Z}})
  },Z)
  // The near lip covers the end of the forearm in every hand pose.
  loc(x,y,1,A,()=>{
    let front=[[-R,D],[-R,D+1.33*H,R,D+1.33*H,R,D]]
    let cloth=c.createLinearGradient(-R,D,R,D)
    const pal=m?['#9bbc71','#b6d389','#8eb065','#65894d','#496a40']:['#987045','#e3c183','#a17c48','#52436b','#382e54','#27213f']
    pal.forEach((k,i)=>cloth.addColorStop(m?i/4:[0,.082,.166,.18,.71,1][i],k))
    let C=m?38:35
    path([...front,[R-.5,D+C],[R-2,D+C+1.25*H,-R-3,D+C+1.25*H,-R-2,D+C],[-R,D]],cloth,rim,1.6)
    line(front,m?'#e1f1b9':'#8978aa',2.6)
    line([[-R+3,D+5],[-R+14,D+H+7,R-8,D+H+8,R-3,D+6]],m?'#f9ffe341':'#c2b2ee33',1.3)
    if(!m){
     line([[-R+18,D+10],[-R+17,D+41]],'#f2d188',2.3)
     line([[-R+21,D+13],[-R+20,D+42]],'#644f35',1.2)
    }
  })
  pins['manset'+name]=[x-sin(A)*(D+H),y+cos(A)*(D+H)]
  for(let [i,[tx,ty]] of tips.entries()){
   let xx=-s*tx*Z,yy=ty*Z
   pins[name+i]=[x+cos(twist)*xx-sin(twist)*yy,y+cos(twist)*yy+sin(twist)*xx]
  }
 }
 // The length is measured down the local axis. The roots move immediately
 // while the bead, tip and last locks have successively more inertia.
 function chain(im,m,x,y,s,o,tilt,t,pins){
   let [u,v,w,h,cx,W,L]=m?[865,628,149,624,57,112,605]:[780,627,307,627,137,323,1032]
   const count=13,dy=L/count,dh=h/count
   let name=m?(s<0?'rambutL':'rambutR'):'kuncir'
   let a0=(m?-.053*s:.155*sin(o.yaw)-.04)+.136*tilt,tail=0
   let drape=sin(o.yaw)
   let lit=s*signDir(o.yaw)
   function signDir(angle){return angle<0?-1:1}
   let draped=m&&lit>0?abs(drape):0
   const x0=x
   // Drape the two locks over their respective shoulders, including the
   // one away from the camera. Do not slice either lock at a screen plane.
   for(let i=0;i<count;i++){
    let k=(i+.5)/count
    let s1=m?(o.flow?.[i]||0)*(1.02+.12*s):-.00424*lerp(o.spring[7],o.spring[8],S(k))
    let fan=S((k-.45)/.53)
    s1+=fan*(.064*sin(3.28*t-5.2*k+s)+.053*sin(2.21*t-3.1*k))-.01*o.nod*s*k
    let flex=.314*Math.tanh(s1/.314)
    let a=a0+sin(2.24*t-k*1.79+s)*(.018+.039*k)+flex+.013*sin(3.8*t-3*k)+.064*o.bank
    if(m){
      let support=S(k/.30)*(1-S((k-.41)/.28))
      let rest=s*140*cos(o.torso)+sin(o.torso)*58+(o.fabric||0)*.8
      let guiding=-(rest-x0)/234
      a+=limit01(guiding)*support+.034*sin(2.2*t-4.1*k)*k-.023*sin(o.torso)*(1-k)
      function limit01(v){return .42*Math.tanh(v/.42)}
      a-=s*.034*draped*sin(PI*S(k/.31))
      a+=s*.041*draped*S((k-.45)/.24)
    }
    else a+=.06*sin(6*k+1.6*t)
    let ov=i?1.85:0
    loc(x,y,1-.11*draped,a,()=>c.drawImage(im,u,v+dh*i-ov,w,dh+ov,-cx,-ov*L/h,W,dy+ov*L/h+.65),1)
    if(m&&i===7){
      let fl=s*(11+.085*o.vel)
      line([[x,y],[x+fl*.61,y+7,x+fl*.77,y+22]],'#e4faff4f',1.4)
    }
    x-=sin(a)*dy;y+=cos(a)*dy;tail=a
    if(i===0||i===6||i===12)pins[name+(i===0?'A':i===6?'B':'C')]=[x+(m?-8:2),y]
   }
 }

 // Facial construction in the local head frame. The changing contour, eyes,
 // ears and nose are separate cels with independent depth and visibility.
 // Healed diagonal below the right eye, parameterized in the local cheek surface.
 function mark(sk,dir,o,u){
   const k=dir<0?1:-1, q=sk.eye(k)
   const outer=dir>0?sk.ear:sk.earFar[0]
   const dx=(outer-q.x)
   const A=Math.abs(Math.sin(o.yaw))
   let x=lerp(outer,q.x,.21+.75*u)+dir*4*sin(PI*u)
   let y=lerp(dir>0?sk.earY:sk.earFar[1],q.y,.42+.68*u)+23+54*u+sin(u*PI)*1.5
   return [x,y]
 }
 function scar(sk,dir,o,a){
   const amount=sat(o.scar??1),vis=dir>0?1:1-S((a-10)/28)
   if(vis<.002||!amount)return
   let n=25
   c.save();c.globalAlpha*=vis
   let dark=[],edge=[],light=[],shine=[]
   for(let i=0;i<=n;i++){
    let u=amount*i/n,[x,y]=mark(sk,dir,o,u)
    let w=sin(PI*i/n)**.65*(1+.17*sin(u*16)+.07*sin(u*54))
    let relief=o.recent||0,thick=2.85+relief*1.1
    dark.push([x,y-thick*w]);edge.unshift([x-dir*1.1*w,y+thick*.62*w])
    light.push([x-dir*1.3*w,y+thick*.66*w]);shine.unshift([x-dir*1.7*w,y+(thick*.66+1.9)*w])
   }
   path([...dark,...edge],o.recent?'#91393d':'#a45351')
   path([...light,...shine],'#ffe0cbd6')
   line(dark,o.recent?'#6a3034':'#7f394098',1.34)
   if(o.stitched){for(const u of [.22,.41,.60,.79]){
    let [x,y]=mark(sk,dir,o,u)
    line([[x-3*dir,y+4],[x+2.1*dir,y-5]],'#7c4544',1.42)
   }}
   c.restore()
 }
 function faceCel(m,im,o,pose){
  const {a,theta,p,sy,cy,dir,sk}=pose
  const {smile,shy,shock,worry,talk,blink,flat=0}=o
  const {yN,yM,yC,outline}=sk
  const skin=m?['#e19d86','#f6cbb4','#fbd6c0','#f7ccb6']:['#dc9e8e','#f4cbb7','#f8d5c2','#efbca9']
  const ink=m?'#663e3e':'#593237',shade=m?'#dc987e':'#be8076'
  const X=sk.chin,br=sk.bridge,N=sk.nose
  const A=sy,B=cy,f=S((a-32)/28)
  const {headY,Z,dip}=pose.model
  let Ychin=yC
  path(outline,grad(0,-95,Ychin,...skin),ink,2.35)
  c.save();c.clip()
  if(!m){
    let v=sk.eye(-1),u=sk.eye(1),hx=135*A,hy=-103-6*A+111*dip
    let light=c.createRadialGradient(v.x+15,v.y+28,2,v.x+22,v.y+21,142)
    light.addColorStop(0,'#fff5dc55');light.addColorStop(1,'#ffecc900')
    c.fillStyle=light;c.fillRect(-180,-120,350,340)
    // Cel shadow draped over the forehead and temple.
    const e=v.x-45,root=hx-15
    path([[-220,-230],[220,-230],[185,20],[hx+69,hy+28],[hx+49,hy+9,hx+18,hy+10,hx+3,hy+17],
     [hx+9,hy+11],[root-17,hy+10,root-48,hy+5,e+8,v.y-45],[e-3,v.y-13,e+1,v.y+23,e+16,v.y+66],
     [e+3,v.y+54],[e-14,v.y+23,e-20,v.y-5,e-21,v.y-30],[e-24,v.y+22],[e-29,v.y+38,e-27,v.y+62,e-18,v.y+86],
     [e-42,v.y+57,e-55,v.y+34,e-50,v.y-12],[-200,57]],grad(0,-102,66,'#994a5066','#a5505451','#be665446'))
    const edge=sk.outline
    c.save();c.globalAlpha=.46
    line([edge[2].slice(-2),...edge.slice(3,13)],'#fff6d5',4.2)
    c.restore()
  }else{
  c.save();c.translate(0,Z*dip)
  let sc=(m?-70:-112)-dip*22
  path([[-185,-201],[204,-201],[197,23],[144,-27],[111,sc+20],[91,sc+13,48,sc+10,19,sc+14],[9,sc+23],[6,sc+9],[-31,sc+13],[-50,sc+12],[-113,sc+27],[-145,21],[-171,69]],m?'#9b443f5a':'#8b454840')
  c.restore()
  }
  // Wrap light over the cheekbone, follow the rounded mandible, and separate
  // the submental plane from the side of the face on an upshot.
  const [jx,jy]=sk.jaw,ex0=sk.eye(-1),E=sk.ear
  const up=S((-dip+.045)/.39),down=S((dip+.046)/.37)
  let T=sk.earY
  c.save()
  let cheekNear=c.createLinearGradient(E,T,ex0.x+15,ex0.y)
  cheekNear.addColorStop(0,m?'#a34d4c69':'#9b495369')
  cheekNear.addColorStop(.72,m?'#e98d660d':'#c56a5b14');cheekNear.addColorStop(1,'#ffe9de00')
  c.globalAlpha=.23+.77*S(a/30)
  c.fillStyle=cheekNear;c.fillRect(-240,-170,455,410)
  c.restore()
  c.save()
  c.globalAlpha=.26+.59*S(a/24)
  const R=sk.project(-114,36,62)
  let edge=lerp(E+15,ex0.x-41,.28)
  path([[E-82,-52],[edge-14,-56],[edge-3,T+6,edge-1,T+7,edge+17,T+31],[edge+7,T+27],
    [edge+17,jy-1,jx+39,jy+28,X-17,yC-4],[X-69,yC+13],[E-77,jy+25]],'#b96b603e')
  c.restore()
  if(up>.002||A>.02){
   const depth=2+up*32+A*6,dx=X-jx
   c.save();c.globalAlpha=.33+.43*up+.17*A
   const y0=yC-depth, f=1-.67*A, w=dx*f
   path([[jx-22,jy-19],[jx+dx*.16,jy+8-depth*.28,X-dx*.35,y0+1,X-13,y0+3],
     [X-4,y0+4,X+5,y0+3,X+11*f,y0+1],
     [X+w*.42,y0-4,X+w*.83,jy+6-depth*.26,X+w+34,jy-26],
     [X+w+38,yC+40],[jx-35,yC+53]],grad(0,jy,yC+10,m?'#b76f6186':'#a4575593',m?'#d99476cd':'#c78577ca'));c.restore()
  }
  c.save()
  c.globalAlpha=m?.07+.39*A:.09+.52*A
  line([[jx+3,jy-3],[jx+22,jy+17,X-35,yC-13,X-16,yC-7]],m?'#fff1d2':'#ffe5d5',2.8)
  c.restore()
  for(let s of [-1,1]){
   let ex=sk.eye(s),v=ex.x
   if(!ex.visible)continue
   c.save()
   let foreshorten=ex.w
   if(!m&&s>0){
     // Both endpoints ride along their visible portions of the orbit.
     // Only the nose and the outer contour are allowed to hide the lid.
     const near=ex.x-37.5*ex.w,far=ex.x+37.5*ex.w
     let rim=sk.outline[3].at(-2),t=S((a-25)/17)
     const inner=lerp(near,max(near,br+5+18*S((a-34)/23)),t)
     const outer=lerp(far,min(far,rim-3+11*S((a-41)/14)),t)
     foreshorten=max(.051,(outer-inner)/75)
     v=(inner+outer)*.5+9*S((a-43)/13)
     c.globalAlpha*=ex.alpha*(1-S((a-49)/8))
   }else if(s>0)c.globalAlpha*=ex.alpha??(1-S((a-42)/8))
   // The lid follows its socket. Keep iris scale stable and let the lid
   // clip its edges. Keep the head locally level through the turn.
   if(!m){
    let x=-38
    c.save();c.translate(v,ex.y);c.scale(s*foreshorten,1);c.globalAlpha*=.36
    path([[x-5,-16],[x+9,-38,x+53,-50,x+80,-30],[x+93,-7],[x+58,-9,x+19,-14,x-5,-16]],grad(0,-35,-3,'#a26871','#bd8a8510'));c.restore()
   }
   let cheek=c.createRadialGradient(v,ex.y+35,0,v,ex.y+35,50)
   cheek.addColorStop(0,'#ed7971');cheek.addColorStop(1,'#e8636900')
   c.save();c.globalAlpha=(s>0?1-S((a-6)/23):1)*(.088+shy*.43);dot(v,ex.y+32,62,35,cheek);c.restore()
   loc(v,ex.y,1,ex.slant,()=>eye(m,s,{...o,look:dir*o.look,side:0,profile:p,dir,foreshorten,slant:ex.slant}))
   c.restore()
  }
  let nx=N,nSide=dir<0?(-1+2*S(a/36)):1
  c.save();c.translate(0,0)
  if(!m){
    detail.nose(sk,o,pose)
  }else{
   for(let i=0;i<13;i++){
    let x=((i*37%69-39)*dir)*(.97-.25*A)+br-14*A,y=sk.bridgeY+18+(i*17%21)-6*sin(i)
    dot(x,y,1.26+i%3*.22,1.1+i%2*.4,'#9e573b9b')
   }
   path([[nx-nSide,yN-12],[nx-11*nSide,yN-2,nx-11*nSide,yN+1,nx+nSide,yN+4]],shade)
   line([[nx+3*nSide,yN-9],[nx+4*nSide,yN]],'#fff8e9',1.8)
  }
  if(m){c.save();c.globalAlpha=1-f
  line([[nx-4*nSide,yN-6],[nx-1,yN+1,nx,yN+5]],ink,1.7);c.restore()
  if(a>8){c.save();c.globalAlpha=S((a-8)/57)
   line([[nx-14-14*A,yN+8],[nx-10-15*A,yN+7,nx-8-14*A,yN+10]],ink,1.54);c.restore()}
  }
  c.restore()
  if(!m){
    scar(sk,dir,o,a)
    if(o.gesture==='cheek'&&o.arm>.60){
      const [x,y]=mark(sk,dir,o,o.touch??.82),contact=S((o.arm-.60)/.40)
      const sh=c.createRadialGradient(x+1,y+12,3,x-1,y+10,28)
      sh.addColorStop(0,'#7134345e');sh.addColorStop(1,'#93463800')
      c.save();c.globalAlpha*=contact
      dot(x-6,y+11,34,28,sh)
      line([[x-13,y+9],[x+3,y-1,x+9,y+10]],'#b46c593e',2.2)
      c.restore()
    }
  }
  let mx=sk.lips
  if(m)loc(mx,yM-95,1-p*.23,0,()=>mouth(m,{...o,side:0}),1)
  else loc(mx-1.8*p,yM,1-p*.23,-.035*p,()=>detail.mouth(o,p),1)
  c.restore()
 }
 function ear(m,x,y,z,sign){
  if(z<.01)return
  loc(x,y,z*sign,.18*sign,()=>{
    path([[0,-34],[21,-65,38,-31,31,0],[27,23,7,44,-7,46],[-26,48,-17,26,-22,10]],grad(0,-37,45,'#ffe7d0',m?'#efb79c':'#daa192','#f6c7ab'),'#593539',2.2)
    path([[0,-19],[17,-49,27,-18,22,1],[20,-14,5,-2,7,11],[-1,21,-11,19,-10,7],[-7,-8,8,-3,0,-19]],grad(0,-28,19,'#734444','#c78374'))
    line([[1,-15],[10,-42,25,-26,23,-9]],'#814842',2.05)
    line([[-4,25],[9,21,8,11,15,12]],'#995853',1.6)
    line([[19,-34],[26,-27,27,-22,28,-11]],'#ffedda',2.4)
  },1)
 }
 function headPose(m,yaw,model){
  let theta=abs(yaw),a=theta*180/PI,sy=sin(theta),cy=cos(theta),dir=yaw<0?-1:1
  const p=S((a-12)/78)
  const sk=headConstruction(m,theta,model)
  return {theta,dir,a,p,sy,cy,sk,model}
 }

 const paintHair=require('./rambut.cjs')({c,loc,dot,grad,line,path,lerp,S,sat,ear})
 const robes={}
 for(let id of ['j','m']){robes[id]=volume.robe(id==='m',art[id])}
 function actor(id,X,Y,z,t,opts={}){
  const m=id==='m',im=art[id],p=m?0:1.92
  const o={yaw:0,torso:0,sway:0,focus:0,blink:0,pitch:0,look:0,tilt:0,smile:0,worry:0,shock:0,talk:0,shy:0,nod:0,lag:0,arm:0,handSide:-1,lean:0,gesture:'open',...opts}
  let b=sin(t*2.13+p),slow=sin(t*1.38+p)
  if(!m){
    const contact=o.gesture==='cheek'?S((o.arm-.58)/.42):0
    o.tilt+=.012*slow+.019*contact-.014*o.worry
    o.shift=(o.shift||0)-2.5*contact
    o.clearTemple=max(o.clearTemple||0,.91*contact)
  }
  let {yaw}=o,pins={}
  o.hips??=o.torso*.47;o.bank??=0;o.vel??=0;o.spring??=Array(9).fill(0);o.time=t
  const model=proportions(m,o,b,slow)
  let {H,unit,neck,sw,sh,skullWidth,aspect,pitch,tilt,dip,hx,hy,headY,Z}=model
  let pose=headPose(m,yaw,model),{sy:A,cy:B,dir,sk}=pose
  pose.pin=(name,x,y)=>pins[name]=face(x,y,0,true)
  const [bang,fringe,side,loose,short,long,bun,pony]=o.spring
  o.unit=unit
  function face(x,y,z=0,raw=false){
   let X=x*dir*skullWidth,Y=aspect*(raw?y:headY(y,z))
   return [hx+X*cos(tilt)-Y*sin(tilt),hy+X*sin(tilt)+Y*cos(tilt)]
  }
  pins.pusat=face(0,-28)
  pins.mastoid=face(...sk.neckAnchor,0,true)
  pins.ubun=face(...sk.crown,true)
  pins.telinga=face(sk.ear,sk.earY,0,true)
  c.save();c.translate(X,Y);c.scale(z,z);c.lineJoin=c.lineCap='round'
  let [kx,ky]=face(-205*A+dir*min(17,max(-17,bun*.6)),-243)
  kx+=12*cos(yaw)-26*sin(yaw)
  if(!m)chain(im,false,kx,ky,1,o,tilt,t,pins)
  function tails(s){
   let [x,y]=face(s*133*B-35*A+(s>0?75*A*A-29*A**5:0)-16*A*B,-19-27*A*B)
   x+=min(12,max(-12,side*.45))
   chain(im,true,x,y,s*dir,o,tilt,t,pins)
  }

  let turn=sin(o.torso),roll=9*turn+o.bank*64+1.9*slow
  let l=(o.handSide===-1?o.arm:0)*24+roll+2.6*b,r=(o.handSide===1?o.arm:0)*24-roll-2.6*b
  loc(0,neck,sw,o.lean,()=>{
   robes[id].paint(c,o.torso,l,r,b,o.arm,o.hips,o.bank,o)
  },sh)
  loc(hx,hy,dir*skullWidth,tilt,()=>paintHair(m,im,o,pose,true),aspect)
  // Local neck silhouette. Move with the mastoid region under the ear.
  // Paint in facing coordinates, and leave the bottom of the V collar uncovered.
  loc(0,neck,dir*unit,o.lean,()=>{
   let edge=(m?66:65)*(cos(o.torso)+.079*turn*turn),base=dir*turn*9+dir*(m?4:0)
   const local=(point)=>{
    let [x,y]=point;y-=neck
    return [dir*(x*cos(o.lean)+y*sin(o.lean))/unit,(y*cos(o.lean)-x*sin(o.lean))/unit]
   }
   const [ax,ay]=local(face(...sk.neckAnchor,0,true))
   const [x]=local(face(0,53,0,true))
   const L=base-edge,R=base+edge
   let rear=L+min(8,max(-7,(x-L-edge)*.27))-(m?6:0)*A,front=R+min(11,max(-9,x*.41))+4*A
   let bottom=m?58:34
   let contour=[[L,bottom],[L+3,17,rear+2,-39,rear,-78],
    [front,-93],[front-4,-46,R-1,16,R,bottom],
    [base+edge*.51,bottom+40,base+3,bottom+(m?76:94)],[base-edge*.7,bottom+30,L,bottom]]
   path(contour,grad(0,-50,bottom+43,m?'#b77662':'#a56461',m?'#da9e86':'#d49485',m?'#f7cdb3':'#f0c6b9'))
   c.save();c.clip()
   let off=S((-dip+.1)/.45)*26
   c.save();c.scale(dir,1)
   path([[-136,-165],[144,-165],[144,bottom+19-off],[base+14,bottom+36-off,base-edge*.7,bottom-8-off,L-34,-41-off]],m?'#a963535e':'#8e414051')
   c.restore()
   c.globalAlpha=.61*S((pose.a-22)/57)
   path([[ax-8,ay],[ax-11,ay+44,base-14,22,base+21,42],
        [base+4,28,ax+6,ay+16,ax+11,ay-6]],'#8c413838')
   c.restore()
   line(contour.slice(0,2),m?'#5b3434':'#50313b',2.1)
   line([[front,-93],contour[3]],m?'#5b3434':'#50313b',2.1)
  },unit)
  if(m){tails(1);tails(-1)}
  loc(hx,hy,dir*skullWidth,tilt,()=>{
   faceCel(m,im,o,pose)
   paintHair(m,im,o,pose,false)
  },aspect)
  function torso(x,y,v){
   let belt=S((y-72)/367),ang=lerp(o.torso,o.hips,belt),rise=sin(ang)
   let a=(x*(cos(ang)+.052*rise**2)+(v-31)*rise+Math.sign(x)*rise**2*9+belt*(15*o.bank-12*(o.torso-o.hips)))*sw,h=(y+x*(o.bank*.64-.045*rise))*sh
   return [a*cos(o.lean)-h*sin(o.lean),neck+h*cos(o.lean)+a*sin(o.lean),v*cos(o.torso)-x*sin(o.torso)]
  }

  pins.dahi=face(...sk.forehead,true)
  if(o.showGrid)for(let j=0;j<3;j++)sk.rings[j].forEach(([x,y,z],i)=>{pins['arc'+j+'_'+i]=face(x,y,0,true);if(z>=0)pins['live'+j+'_'+i]=pins['arc'+j+'_'+i]})
  for(let sign of [-1,1]){
   let cheek=face(sign*135*B+61*A,8,60)
   let suffix=sign*dir<0?'L':'R'
   pins['pipi'+suffix]=cheek
   if(sk.eye(sign).visible)pins['mata'+suffix]=face(sk.eye(sign).x,sk.eye(sign).y,0,true)
  }
  if(!m){
    for(let [tag,K] of [['ujung',0],['luka',.51],['bawah',1]])pins[tag]=face(...mark(sk,dir,o,K),0,true)
  }
  pins.hidung=face(sk.nose,sk.yN,0,true);pins.dagu=face(sk.chin,sk.yC,0,true)
  pins.bibir=face(sk.lips,sk.yM,0,true);pins.rahang=face(sk.jaw[0],sk.jaw[1],0,true)
  pins.leher=torso(0,36,44);pins.dada=torso(0,155,122);pins.pinggang=torso(0,376,85)
  for(let s of [-1,1]){
   let S=torso(s*(m?151:158),99-(s<0?l:r)*.84,65)
   pins[s<0?'kerahL':'kerahR']=torso(s*(m?51:49),52,64)
   arm(s,m,o,im,t,S,pins.dagu,pins)
  }
  c.restore()
  if(o.report)o.report(id,yaw,o.torso,Object.fromEntries(Object.entries(pins).map(([key,[x,y]])=>[key,[Math.round((X+x*z)*10)/10,Math.round((Y+y*z)*10)/10]])),o.hips,{pitch:+(pitch*180/PI).toFixed(2),roll:+(tilt*180/PI).toFixed(2),unit:+(H*z).toFixed(2),lapel:+((o.torso+(o.drape||0))*180/PI).toFixed(2),hem:+((o.hips+(o.hem||0)*.5)*180/PI).toFixed(2)})
 }
 return actor
}
