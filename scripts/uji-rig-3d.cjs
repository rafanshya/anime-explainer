// Structural checks for a self-contained animated GLB 2.0. Built-in modules only.
const fs=require('node:fs'),assert=require('node:assert/strict')
function inspect(file){
 const buf=fs.readFileSync(file)
 assert.equal(buf.toString('ascii',0,4),'glTF','Bukan GLB')
 assert.equal(buf.readUInt32LE(4),2)
 assert.equal(buf.readUInt32LE(8),buf.length)
 assert.equal(buf.toString('ascii',16,20),'JSON')
 const end=20+buf.readUInt32LE(12)
 const gltf=JSON.parse(buf.toString('utf8',20,end))
 assert.equal(gltf.asset.version,'2.0')
 assert(end+8<=buf.length&&buf.readUInt32LE(end+4)===0x004e4942,'Tidak ada data biner')
 assert(end+8+buf.readUInt32LE(end)<=buf.length)
 const {nodes,skins,meshes,animations,accessors}=gltf
 assert(skins?.length&&animations?.length,'Perlu skin dan klip animasi')
 const joints=new Set()
 for(const s of skins){
  assert(s.joints?.length)
  assert.equal(s.joints.length,new Set(s.joints).size)
  for(const id of s.joints){assert(nodes[id]);joints.add(id)}
  if(s.inverseBindMatrices!=null)assert.equal(accessors[s.inverseBindMatrices].count,s.joints.length)
 }
 let vertices=0
 for(const obj of nodes.filter(n=>n.skin!=null)){
  assert(skins[obj.skin]&&meshes[obj.mesh])
  for(const {attributes:a} of meshes[obj.mesh].primitives){
    const n=accessors[a.POSITION].count
    assert.equal(accessors[a.JOINTS_0].count,n);assert.equal(accessors[a.WEIGHTS_0].count,n)
    vertices+=n
  }
 }
 assert(vertices>0)
 let animated=false
 const clips=animations.map(clip=>{
  let t0=Infinity,t1=-Infinity
  for(const ch of clip.channels){
   const {node,path}=ch.target;assert(nodes[node])
   if(joints.has(node))animated=true
   assert(['translation','rotation','scale','weights'].includes(path))
   const sm=clip.samplers[ch.sampler]
   const a=accessors[sm.input],b=accessors[sm.output]
   assert(a.type==='SCALAR'&&a.count>=1)
   if(path!=='weights')assert.equal(b.count,a.count*(sm.interpolation==='CUBICSPLINE'?3:1))
   if(path==='rotation')assert.equal(b.type,'VEC4')
   t0=Math.min(t0,a.min[0]);t1=Math.max(t1,a.max[0])
  }
  assert(Number.isFinite(t1-t0)&&t1>t0)
  return {name:clip.name,seconds:t1-t0,channels:clip.channels.length}
 })
 assert(animated,'Tidak ada tulang yang dianimasikan')
 return {file,bones:joints.size,vertices,clips}
}
if(require.main===module){
 const files=process.argv.slice(2)
 assert(files.length,'node uji-rig-3d.cjs tokoh.glb')
 for(const file of files)console.log(JSON.stringify(inspect(file)))
}
module.exports=inspect