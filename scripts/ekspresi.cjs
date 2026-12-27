// Face details in the head's drawing coordinates. Keep gaze independent of the
// lid curve and use depth to occlude the second eye, even while smiling.
const {min,max,sin,cos,PI,abs}=Math
const sat=x=>min(1,max(0,x)), mix=(a,b,t)=>a+(b-a)*t,S=x=>sat(x)**2*(3-2*sat(x))
module.exports=function({c,loc,path,line,dot,grad}){
 function alpha(a,fn){if(a<.001)return;c.save();c.globalAlpha*=sat(a);fn();c.restore()}
 function eye(s,o){
   const {look,focus,worry,smile,pitch,shock,shy,blink,foreshorten:u}=o
   const q=1-sat(blink), joy=o.joy||0, z=o.profile
   const far=s>0, k=far?S((z-.09)/.53):0, intense=sat(focus+.16*(o.flat||0))
   const widen=sat(shock),relax=sat(smile*.3+intense*.27)
   const lid=sat(.55*(o.flat||0)+.09*smile+.15*intense)
   const w=37.5-1.5*z+1.9*smile
   let sx=s*u
   const skew=.10+.044*intense-.07*worry-.027*widen
   loc(0,0,sx,-s*skew,()=>{
     const col='#271928',fold='#754a4f'
     const I=mix(1,5.4,q),O=mix(-.3,-3.5+3.5*worry-1.5*intense,q)
     const high=-(far?.44+.56*S((u-.08)/.46):1)*(1-lid)*(13.4+7.8*widen)*(1-.18*z)
     const shut=6.5-joy*20
     const a=mix(shut,high*.88+pitch*2.1,q),b=mix(shut,high*1.17+pitch*1.8,q)
     const y=mix(shut,(far?.48+.52*S((u-.08)/.45):1)*(13.6-4.4*relax+2*widen-4.2*lid+pitch*.6),q)
     const L=[[-w,I],[-w*.69,a,w*.16,b,w,O]]
     const lo=[w*.55,y+1.4*q,-w*.38,y+1.6*q,-w,I]
     // Socket, eyelid and tapered eye corners are separate ink strokes.
     const shadow=grad(0,-28,7,'#ac645700','#ae6f6270','#cc8a881a')
     path([[-w-6,-3],[-w+5,-25,9,-32,w+4,-22],[w+7,O+1],[3,-8,-13,0,-w-6,9]],shadow)
     if(q>.125){
       c.save();path([...L,lo],grad(0,-11,9,'#997d92','#e6dbe3','#fffdf4'));c.clip()
       let gaze=look*(11.9-1.2*z)
       let x=s*gaze+.38-(far?0:10.4)*z+5.3*k
       let cy=pitch*3.3+.7*(o.flat||0)+.42+(.24*sin(3.9*o.time))
       const r=14.35
       loc(x,cy,r/u,0,()=>{
         c.rotate(skew-s*o.slant)
         dot(0,0,1,1.082,'#20172e')
         dot(0,.022,.883,1.02,grad(0,-1,1,'#160f24','#342044','#693f70','#bc78ac'))
         for(let n=0;n<16;n++){
           const t=.35+n*.157
           line([[cos(t)*.45,sin(t)*.49],[cos(t)*.816,sin(t)*.902]],n%2?'#ffbbdb3d':'#904f9033',.04)
         }
         dot(-.01,-.07,.39,.642,'#21132e')
         dot(0,-.055,.26,.5,'#0e091c')
         line([[-.66,.49],[-.46,.88,.39,.96,.73,.46]],'#f4a6d999',.077)
         dot(.03,.76,.265,.088,'#f5bddaab')
         const side=s*o.dir
         dot(-.46*side,-.26,.231,.219,'#ffecf7')
         dot(-.44*side,-.28,.128,.132,'#fff')
         dot(.52*side,.35,.11,.11,'#ffedea')
       },r)
       c.fillStyle=grad(0,-10,4,'#231021aa','#44264900');c.fillRect(-50,-36,100,52);c.restore()
       line([[w,O],[w*.6,y*.69,w*.16,y*.73]],'#744848',1.19)
       line([[-w+3,I+2],[-w*.67,y*.81,-w*.42,y*.78]],'#aa705f90',1)
       alpha(.66*q,()=>line([[-10,y*.84+2],[-3,y*.9+3,9,y*.8+2]],'#fff7e3',1.45))
     }
     const width=4.7+.91*q
     path([...L,[w+4,O-.6,w+10,O-7.4],[w+4,O-5.5,w-.2,O-6.1],[w*.17,b-width*1.41,-w*.74,a-width*.62,-w,I]],col)
     line(L,col,1.26)
     path([[w-9,O-3.3],[w-4,O-4.5,w+4,O-11.6],[w+2,O-5.6,w-3,O-2.8]],col)
     const Y=mix(-3,-14+pitch*1.5+lid*7-widen*3,q)
     line([[-w*.82,Y+8],[-w*.5,Y-6,w*.08,Y-4,w*.8,Y]],'#824d4e9e',1.43)
     line([[-w*.73,Y+8],[-w*.5,Y+1,-w*.2,Y+1]],'#ffeedf99',1.6)
     let lift=-28.5-8*widen+3.7*intense+5.4*lid-(s*o.dir<0?shy*4:0)
     let inner=lift+4.1*focus-10.8*worry+2.8,outer=lift-5.6*focus+8.4*worry-.5
     const arch=lift-7.6-1.8*smile
     path([[-w-1,inner],[-w*.43,arch+1,w*.28,arch+2.2,w+10,outer-3.7],
       [w*.36,arch+7,-w*.34,arch+8,-w+5,inner+3.7],[-w+1,inner+3.2]],'#352035')
     line([[-w+9,inner-4],[-w*.29,arch-3,w*.54,arch+2]],'#59364c9e',.98)
     if(shy>.05)alpha(shy,()=>{for(let i=0;i<6;i++)line([[6+i*6,24+2*sin(i)],[1+i*6,31+3*sin(i)]],'#be53418d',1.5)})
   },1)
 }
 function nose(sk,o,pose){
   const {a,dir,sy}=pose, x=sk.nose,y=sk.yN,u=sk.bridge,h=sk.bridgeY
   const profile=S((a-38)/25)
   const shade=dir<0?(-1+2*S(a/38)):1
   for(const flip of [-1,1]){
     const f=flip,dx=14.3*f
     const k=1-S((a-37)/25)
     alpha((1+flip*shade)*.5*(.08+.92*k),()=>{
       let root=u-3*f,blind=y-14
       let g=grad(0,h-12,y+3,'#c58b775e','#b77465','#bd8076')
       path([[root-13*f,h-20],[root-3*f,h-14,root+f,h+7,root+2*f,h+18],
           [root+4*f,h+36,x-8*f,blind,x+1.5*f,y+4.7],
           [x-4.5*f,y+1.8,x-12*f,y-4.7,x-dx,blind+6],
           [x-13*f,blind-17,root-2*f,h+16,root-4*f,h+4],[root-6*f,h-9,root-10*f,h-16,root-13*f,h-20]],g)
       line([[root-5*f,h-5],[root+f,h+10,x-14*f,blind-4,x-dx,blind+6],[x-11*f,y-4,x-4*f,y+.4,x,y+4.3]],'#7a43449a',1.45)
       line([[u+2*f,h+12],[u+4*f,h+32,x-5*f,y-13,x,y-5]],'#fff4dc',2.55)
       path([[x-6*f,y-3],[x+2*f,y-4],[x+3*f,y+1],[x,y+3]],'#fff8e4ab')
     })
   }
   alpha(S((a-8)/38),()=>{
     let e=x-14-11*sy
     line([[e-4,y+6],[e,y+5,e+3,y+6,e+4,y+8]],'#783e43',1.58)
     line([[e-6,y+3],[e-2,y+1,e+3,y+2]],'#ffeed899',1.6)
   })
   alpha(.55*S((a-39)/10)*(1-S((a-57)/9)),()=>{
     const topY=sk.eye(1).y
     line([[u+2,topY+1],[u+2,topY+14,x-12,y-17,x-2,y-4]],'#a35851',1.4)
   })
   alpha(.64*profile,()=>line([[x-11,y+8],[x-5,y+5,x-3,y+4]],'#9f5d52',1.25))
 }
 function mouth(o,p){
    const {talk,shock,worry,smile}=o
    const b=smile*7.5-3.5*worry, open=sat(talk*.92+sat(shock)*.28)
    const w=(28+6*smile-5*shock)*(1-.16*p)
    const gap=open*(12+3.4*smile),top=-2.8*open
    const L=-b-2.1*smile,R=-b+2.1*smile+1.2*p
    const corner=-w*.08
    const center=1.2+smile*.7
    path([[-w*.7,2],[corner-7,center-3.8,corner-3,center-1.1],[corner+1,center-2.8,w*.75,2.4]],'#c365633c')
    if(gap>.3){
      const shape=[[-w,L],[-w*.56,center+top,w*.26,center+top,w,R],[w*.45,center+gap,-w*.46,center+gap,-w,L]]
      c.save();path(shape,'#742f41');c.clip()
      if(gap>3.2){
        dot(-w*.09,gap+.1,w*.65,gap*.52,'#da8380')
        path([[-w,L],[-w*.49,top-1,w*.29,top-1,w,R],[w*.47,top+3.2,-w*.48,top+3.7,-w,L]],'#fff6ed')
      }
      c.restore()
    }
    const U=[[-w,L],[-w*.63,center+top,-w*.22,center+top,corner,center+top*.89],[w*.11,center+top,w*.57,center+top,w,R]]
    line(U,'#67303b',1.8)
    line([[-w-2,L-1.2],[-w+1,L+.7,-w+5,L+1.4]],'#814047',1.46)
    path([[-10,8+gap],[-2,9.7+gap,6,9.1+gap,11,7+gap],[6,11.4+gap,1,13+gap,-10,8+gap]],'#a75e546c')
    line([[-8,4+gap],[-3,5.4+gap,3,4.7+gap]],'#fff1d6ed',2.1)
 }
 return {eye,nose,mouth}
}
