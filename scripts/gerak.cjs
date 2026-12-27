// Movement from the Jinshi short. Use one sequence per performer per shot.
const {abs,min,max,sin,cos,PI,round,floor}=Math,deg=PI/180
const sat=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k,S=x=>sat(x)**2*(3-2*sat(x)),E=x=>1-(1-sat(x))**3
const controlCache=new WeakMap()
function poseAt(sequence,now){
 let head=sequence[0][1],chest=head*.55,waist=head*.225,sight=0,drop=0,bank=0,dip=0,shift=0
 const q=x=>{x=sat(x);return x*x*x*(10+x*(6*x-15))}
 const arc=x=>sin(PI*sat(x))**2
 for(let i=1;i<sequence.length;i++){
  const [start,to,len]=sequence[i],n=(now-start)/len,init=sequence[i-1][1],change=to-init
  const intensity=abs(change)/90
  const ease=(x)=>q(x+.072*sin(PI*sat(x)))
  const H=ease(n/.997)-.033*arc((n+.21)/.37)*(1-S((abs(init)-60)/27))
  const R=q((n-.106)/1.052)+.053*arc((n-.84)/.655)-.039*arc((n+.214)/.55)
  const hip=q((n-.213)/1.193)+.044*arc((n-1.20)/.71)
  const settle=(1-S((abs(to)-70)/19))*.031*arc((n-.827)/.556)
  head+=change*(H+settle);chest+=change*.55*R;waist+=change*.225*hip
  sight+=change*q((now-start+.14)/.191)
  const anticipation=arc((n+.24)/.423),follow=arc((n-.34)/.795)
  shift+=change*(.096*arc((n-.094)/.77)-.125*anticipation-.065*arc((n-.85)/.72))
  bank+=change*deg*(.09*arc((n-.02)/.884)-.061*arc((n-.651)/.78)-.048*anticipation)
  drop+=intensity*(1.24*arc((n+.056)/.743)-.62*arc((n-.56)/.86))
  dip+=intensity*(.086*arc((n+.065)/.62)-.057*follow+.028*arc((n-1.06)/.66))
 }
 return {yaw:head*deg,torso:chest*deg,waist:waist*deg,gaze:(sight-head+sequence[0][1])/116,bank,drop,shift,arc:dip}
}
function joints(seq,now){
 let db=controlCache.get(seq)
 if(!db){
  const modes=[[20,.53,133],[15,.48,151],[12,.51,152],[10,.45,142],[8.3,.55,158],[7.1,.5,154],[14,.58,-144],[9.3,.49,-176],[6.7,.58,-165],[14,.83,1],[8.3,.66,1],[9.4,.49,91]]
  db={t:[],modes:modes.map(([w,d,l])=>({w,d,l,x:0,v:0})),last:poseAt(seq,-1),speed:0,turnRate:0}
  controlCache.set(seq,db)
 }
 const hz=240,n=max(0,round(now*hz))
 while(db.t.length<=n){
  let time=db.t.length/hz,g=poseAt(seq,time)
  const speed=hz*(g.yaw-db.last.yaw),acc=hz*(speed-db.speed)
  const action=(acc*cos(g.yaw*.63)-.58*speed*speed*sin(g.yaw)+1.1*speed)
  let rate=(g.torso-db.last.torso)*hz,acceleration=(rate-db.turnRate)*hz
  db.turnRate=rate
  let modes=db.modes.map(({x,v,l,d,w},i)=>{
   // Base acceleration, angular drag, gravity and damping in head space.
   let F=-l*(i>=9?acceleration+1.7*rate:action)-2*d*w*v-w*w*x
   v+=F/hz;x+=v/hz;db.modes[i].v=v;db.modes[i].x=x
   return x
  })
  let samples=[0,modes[2],modes[3],modes[4],modes[5]]
  g.curls=Array.from({length:13},(_,i)=>{
   let u=(i+.5)/13*4,h=floor(u)
   return -.0044*mix(samples[h],samples[h+1],u-h)
  })
  g.speed=speed;g.spring=modes.slice(0,9);g.lag=g.yaw-g.torso/.55;g.tilt=.46*g.bank
  g.drape=.036*Math.tanh(modes[9]/.066);g.hem=.075*Math.tanh(modes[10]/.092)
  g.fabric=8*Math.tanh(modes[11]/12)
  db.last=g;db.speed=speed;db.t.push(g)
 }
 return db.t[n]
}
function sample(seq,d,opts={}){
 if(!Number.isFinite(d)||d<0)throw new RangeError('Invalid time')
 if(!controlCache.has(seq)){
   if(!Array.isArray(seq)||!seq.length||seq.some((p,i)=>!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1])||Math.abs(p[1])>90||(i>0&&(!Number.isFinite(p[2])||p[2]<=0||p[0]<seq[i-1][0]))))throw new RangeError('Invalid turn sequence')
 }
 const {elapsed=d,duration=1,amplitude=[],report,...options}=opts
 const t=elapsed,u=sat(d/duration),vo=amplitude
 function flap(...ats){
  let b=0
  for(let a of ats){
    const dur=.96+.12*sin(a*7.91)
    let v=(d-a)/dur
    b=max(b,S((v+.065)/.068)*(1-S((v-.022)/.132)))
  }
  return b
 }
 const {id='j',from=0,to=0,turn=.25,tilt=0,pop=0,blinks=[.69,2.57],focus=0,voice=0,weight=1,leaning=0,...o}=options
 const g=joints(seq,d)
 const come=S((d-turn+.17)/.154)
 let base=seq[0][1]*deg
 const breath=sin(t*2.11+.42),reach=o.arm||0
 let axis=g.torso-.55*base
 let bodyX=weight*(26*axis+5*breath+4*sin(PI*u)**2+28*g.bank+g.shift*.46)+(o.handSide||-1)*8*reach
 let bodyY=weight*(10*g.drop-7.3*reach+3.4*cos(t*2.22))
 const lean=.043*g.torso+.91*leaning+.445*g.bank+.012*breath+(o.handSide||-1)*.029*reach
 let gesture=d,accent=o.accent||0
 let w=round(t*60)
 // Smooth speech energy through the pauses, preserving the consonant attacks.
 let volume=0
 for(let i=-4;i<=4;i++)volume+=(5-abs(i))*(vo[w+i]||0)/25
 const tone=voice*sat(volume*(.84+.16*sin(t*29.12)))
 let attention=.73*mix(from,to,come)+.46*g.gaze+.016*sin(t*3.7)+.83*(o.glance||0)
 if(id==='j'){
   attention+=.048*(S((d-.96)/.079)-S((d-1.27)/.115))-.055*S((d-2.21)/.10)
 }
 let elevation=o.elevation==null?undefined:o.elevation+.035*g.drop+g.arc*.48
 return {dx:pop*9*(1-E(d/.4))+bodyX,dy:pop*23*(1-E(d/.41))+bodyY,pose:{
   scar:0,...o,manualPitch:elevation,gestureTime:gesture,accent,arc:g.arc,shift:g.shift,drape:g.drape,hem:g.hem,fabric:g.fabric,yaw:g.yaw,torso:g.torso,lag:g.lag,lean,flow:g.curls,report,spring:g.spring,hips:g.waist,bank:g.bank,vel:g.speed,
   tilt:.52*tilt-.008*g.yaw+.018*sin(t*1.9)+g.tilt,
   look:min(1,max(-1,attention)),
   blink:max(o.squint||0,flap(...blinks)),talk:tone,focus,nod:.65*(o.nod||0)+.33*g.drop
 }}
}
module.exports=sample
