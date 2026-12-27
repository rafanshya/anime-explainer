// Regression checks for the optional speech controls and the local review player.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {articulation}=require('./sinkron-bibir.cjs')
const {build}=require('./tinjau-percakapan.cjs')
const doc=fs.readFileSync(path.join(__dirname,'../references/patokan-lishu.md'),'utf8')
const [timing,focus]=[...doc.matchAll(/```json\s*([\s\S]*?)```/g)].map(m=>JSON.parse(m[1]))
const frames=timing.frames,shape=articulation(timing.artikulasi,frames)
const test=i=>shape(i,[.7,.1,.4],.15,0)
assert.deepEqual(test(379),[.7,.1,.4,.15,0])
assert.deepEqual(test(421),[.7,1,.4,0,0])
assert.deepEqual(test(442),[.7,0,.4,1,0])
for(const i of [438,439,440,452,453,454])assert.deepEqual(test(i),[0,0,.4,0,1])
assert(test(436)[0]>test(437)[0]&&test(437)[0]>test(438)[0])
assert(test(440)[0]<test(441)[0]&&test(441)[0]<test(442)[0])
assert.deepEqual(shape(500,[.2,.1,.4],.3,.95),[0,0,.4,0,1])
for(let i=0;i<frames;i++){
  const v=test(i)
  assert(v.every(x=>Number.isFinite(x)&&x>=0&&x<=1))
  assert(v[1]+v[3]+v[4]<=1.000001)
}
for(const bad of [null,[],{lain:[]},{rapat:[[1,3,2,4]]},{lebar:[[-1,0,1,2]]},{bulat:[[0,1,2,frames]]}]){
  assert.throws(()=>articulation(bad,frames))
}

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'uji-lishu-'))
try{
  const file=path.join(dir,'review.json'),video='cek.mp4'
  fs.writeFileSync(path.join(dir,video),'test')
  function player(focus){
    const manifest={actors:['Lishu','Uryuu'],frames,fps:60,views:[['Bersih',video]],marks:[[421,'U <uji>']],focus}
    fs.writeFileSync(file,JSON.stringify(manifest))
    const {output}=build(file)
    const html=fs.readFileSync(output,'utf8')
    fs.unlinkSync(output)
    assert(!html.includes('{{')&&html.includes('U &lt;uji&gt;'))
    return html
  }
  assert(!player().includes('id="bagian"'))
  const view=player(focus)
  assert(view.includes('data-start="369" data-end="537"')&&view.includes('id="close"'))
  for(const bad of [{end:369},{start:-1},{end:frames+1},{x:2},{y:null},{zoom:'2"'}]){
    assert.throws(()=>player({...focus,...bad}),/focus|zoom/)
  }
}finally{
  for(const f of ['review.json','cek.mp4','Tinjau.html'])fs.rmSync(path.join(dir,f),{force:true})
  fs.rmdirSync(dir)
}
console.log('Lishu OK · vokal, penutupan bibir, rahang dan pemutar lokal')
