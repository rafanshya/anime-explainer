// Validate both example rigs and optionally write an SVG construction sheet.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const head=require('./anatomi-kepala.cjs')
const models=['round','long']
const stations=[0,30,45,60,90]
const numbers=h=>[h.nose,h.bridge,h.yN,h.lips,h.yM,h.chin,h.yC,h.ear,h.earY,...h.jaw,...h.neckAnchor,
 ...[-1,1].flatMap(s=>{const e=h.eye(s);return [e.x,e.y,e.w]}),...h.outline.flat()]
function validate(){
 let count=0,worst=0
 for(const style of models)for(const dip of [-.21,0,.21]){
  let prev
  for(let tick=-360;tick<=360;tick++){
   const a=tick/4,h=head(style,a,dip)
   const near=h.eye(-1),far=h.eye(1)
   const context=style+' '+a+'° dip '+dip
   const data=numbers(h)
   assert(data.every(Number.isFinite),context)
   assert.equal(h.dir,a<0?-1:1,context)
   assert.deepEqual(data,numbers(head(style,-a,dip)),context)
   assert(h.outline[0].length===2&&h.outline.slice(1).every(s=>s.length===6),context)
   assert.deepEqual(h.outline.at(-1).slice(-2),h.outline[0],context)
   assert(h.outline.some(s=>s.at(-1)===h.yC&&s.at(-2)===h.chin),context)
   assert(h.ear<near.x&&near.x<far.x&&near.visible,context)
   assert(near.w>0&&near.w<=1&&far.w>0&&far.w<=1,context)
   assert.equal(far.visible,Math.abs(a)<50,context)
   assert(h.earY<h.yN&&h.yN<h.yM&&h.yM<h.yC,context)
   assert(h.jaw[0]<h.chin&&h.jaw[1]<h.yC&&h.neckAnchor[0]<h.ear,context)
   if(Math.abs(a)>=60){
    assert(Math.abs(h.nose-h.tip)<.5&&h.tip>h.lip&&h.lip>h.chin,context)
    assert(h.outline.some(s=>s.at(-1)===h.yN&&Math.abs(s.at(-2)-h.nose)<.5),context)
   }
   if(prev){
    assert.equal(prev.length,data.length)
    const delta=Math.max(...data.map((x,i)=>Math.abs(x-prev[i])))
    assert(delta<2.5,'Discontinuity at '+context+' of '+delta)
    worst=Math.max(worst,delta)
   }
   prev=data;count++
  }
 }
 console.log(count+' poses OK, max step '+worst.toFixed(3)+' local units per 0.25 degree')
}
function sheet(){
 const C='#183346',G='#00866d',R='#bc4d33',P='#e5eced'
 const stroke=(points,color,style='')=>'<path d="M'+points.map(p=>p.join(' ')).join(' L')+'" stroke="'+color+'" stroke-width="2.4" fill="none" '+style+'/>'
 const mark=([x,y],r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
 const text=(x,y,str,size,color=C,weight=500)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+str+'</text>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="1060" viewBox="0 0 1680 1060" font-family="Segoe UI, sans-serif"><title>Konstruksi kepala dan rahang</title><rect width="1680" height="1060" fill="#fafaf6"/>'
 svg+=text(54,64,'Konstruksi kepala saat menoleh',38,C,650)+text(54,106,'Panduan garis mata, siluet wajah dan sambungan leher',22)
 svg+=text(1138,68,'●    Mata dan garis tengah',20,G,650)+text(1138,104,'●    Rahang dan belakang telinga',20,R,650)
 for(const [i,a] of stations.entries())svg+=text(183+i*323,173,a+'°',27,C,650)
 for(const [row,key] of models.entries()){
  const top=200+row*425
  svg+=stroke([[50,top-4],[1630,top-4]],P)+text(54,top+30,key==='round'?'Wajah pendek':'Wajah panjang',20)
  for(const [i,a] of stations.entries()){
   const h=head(key,a),e=h.eye(-1)
   svg+='<g transform="translate('+(202+323*i)+' '+(top+205)+') scale(.698)">'
   const rim='M'+h.outline[0].join(' ')+h.outline.slice(1).map(p=>' C'+p.join(' ')).join(' ')+' Z'
   const x=-3*Math.sin(a*Math.PI/180)
   svg+='<path d="M'+(x-42)+' 8 Q -43 193 -66 225 L -107 248 M'+(x+52)+' 69 Q 43 198 59 226 L 98 248" stroke="'+C+'" fill="none" stroke-width="3"/>'
   svg+='<path d="'+rim+'" fill="#fbdfc9" stroke="'+C+'" stroke-width="3.5"/>'
   svg+='<clipPath id="f'+row+i+'"><path d="'+rim+'"/></clipPath><g clip-path="url(#f'+row+i+')">'
   svg+='<ellipse cx="'+(-16*Math.sin(a*Math.PI/180))+'" cy="-92" rx="147" ry="144" fill="none" stroke="#c29580" stroke-width="1.8" stroke-dasharray="7 7"/>'
   svg+=stroke([[-165,0],[165,0]],G,'stroke-dasharray="8 6"')
   svg+=stroke([[0,-236],[h.bridge*.83,-178],[h.bridge,0],[h.nose,h.yN],[h.lips,h.yM],[h.chin,h.yC]],G,'stroke-dasharray="8 5"')
   for(const eye of [e,h.eye(1)])if(eye.visible){
    const w=eye.w*(row?33:37), H=(row?13:23), v=eye.x
    svg+='<g transform="translate('+v+' '+eye.y+')"><path d="M '+(-w)+' 0 Q 0 '+(-1.98*H)+' '+w+' 1 Q -2 '+(H*1.57)+' '+(-w)+' 0" fill="white" stroke="'+G+'" stroke-width="3"/><ellipse cx="0" cy="0" rx="'+Math.min(w*.53,H*.75)+'" ry="'+(.82*H)+'" fill="#99d9c2" stroke="'+G+'" stroke-width="2.2"/></g>'
    svg+=mark([eye.x,eye.y],4,G)
   }
   for(const xy of [[h.nose,h.yN],[h.lips,h.yM],[h.chin,h.yC]])svg+=mark(xy,5,G)
   svg+='</g><ellipse cx="'+h.ear+'" cy="'+h.earY+'" rx="20" ry="36" fill="#f4c7ae" stroke="'+C+'" stroke-width="3"/>'
   svg+=stroke([h.neckAnchor,[6,235]],R,'stroke-dasharray="5 6"')
   svg+=mark(h.jaw,6,R)+mark(h.neckAnchor,6,R)+'</g>'
  }
 }
 return svg+'</svg>'
}
validate()
if(process.argv[2])fs.writeFileSync(process.argv[2],sheet(),{flag:'wx'})
