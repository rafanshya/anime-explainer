// H runs from the crown of the skull (under the hair) to the underside of the chin.
// The rig can be resized with one measure. The textile atlas has its own texel size.
const {sin,cos,tanh}=Math
module.exports=function proportions(m,o,b,slow){
 const H=(o.headUnit??(m?344:378))
 const unit=H/(m?344:378)
 const base=m?166:199
 const skullWidth=H*(m?.00261:.002175),aspect=H/(m?373:441)
 const neck=H*(m?.275:.293)
 const sw=H*(m?1.523:1.642)/(m?302:316),sh=H*(m?1.88:1.96)/(m?367:374)
 const {yaw,bank,nod}=o,sy=sin(yaw),cy=cos(yaw)
 const nodAngle=.031*b+.167*nod+.123*o.pitch-.054*o.shock+(o.arc||0)
 const pitch=o.manualPitch??(.305*tanh(nodAngle/.305))
 // Project rotation around the ear, then apply the head's own roll.
 const tilt=o.tilt+.013*slow+Math.atan2(sy*sin(pitch),cos(pitch))
 const dip=cy*sin(pitch)
 let hx=unit*(sin(tilt)*62+sy*7+3*slow+bank*49+(o.shift||0))
 let hy=unit*((m?4:10)+4.6*b+6.8*nod-5*o.shock+3.7*sy*sy+o.bank*sy*16)
 const Z=m?117:124
 const headY=(y,z)=>y*(1-cy*cy*(1-cos(pitch)))+z*dip
 return {H,unit,skullWidth,aspect,neck,sw,sh,pitch,tilt,dip,hx,hy,headY,Z,base}
}
