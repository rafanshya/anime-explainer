// node scripts/tinjau-percakapan.cjs review.json [gerak.csv]
// The manifest lives beside the MP4s. Only the HTML file is created.
'use strict'
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const nonempty=x=>typeof x==='string'&&x.trim().length>0
const sec=x=>x.toFixed(2).replace('.',',')
function audit(csv,fps,frames){
  const [header,...rows]=csv.trim().split(/\r?\n/)
  const keys=header.split(',').map(s=>s.trim())
  assert(keys[0]==='frame'&&keys[1]==='second'&&new Set(keys).size===keys.length,'Periksa kolom frame,second.')
  assert.equal(rows.length,frames,'Jumlah frame CSV berbeda.')
  const signals=keys.filter(k=>/_(turn|eye|lip|size|width|height|mid|talk)$/.test(k))
  assert(signals.length,'Data titik wajah tidak ditemukan.')
  const tracks=Object.fromEntries(signals.map(k=>[k,{min:Infinity,max:-Infinity,jump:0,at:0}]))
  let prev={},overlap=0
  rows.forEach((row,i)=>{
    const cells=row.split(',').map(s=>s.trim())
    assert(cells.length===keys.length&&cells[0]!==''&&+cells[0]===i,'Urutan frame salah di '+i)
    assert(cells[1]!==''&&Math.abs(+cells[1]-i/fps)<.0011,'Waktu frame salah di '+i)
    let speakers=0
    for(let j=2;j<keys.length;j++){
      const k=keys[j],value=+cells[j]
      if(!Object.hasOwn(tracks,k))continue
      assert(cells[j]!==''&&Number.isFinite(value),k+' kosong di frame '+i)
      const s=tracks[k]
      if(k.endsWith('_talk')){
        if(value>.01)speakers++
      }else if(!k.endsWith('_turn'))assert(value>0,k+' tidak positif di frame '+i)
      s.min=Math.min(value,s.min)
      s.max=Math.max(value,s.max)
      const delta=Math.abs(value-prev[k])
      if(delta>s.jump){s.jump=delta;s.at=i}
      prev[k]=value
    }
    if(speakers>1)overlap++
  })
  for(const k of signals)tracks[k].jump=+tracks[k].jump.toFixed(5)
  return {frames,overlap,tracks}
}
function build(configFile,csvFile){
  assert(configFile,'Berikan review.json dan, jika ada, gerak.csv.')
  const dir=path.dirname(path.resolve(configFile))
  const {actors,series='Uji karakter',audio='',fps,frames,views,marks,focus}=JSON.parse(read(configFile))
  assert(Number.isFinite(fps)&&fps>0&&Number.isSafeInteger(frames)&&frames>0,'Periksa fps dan frames.')
  assert(Array.isArray(actors)&&actors.length===2&&actors.every(nonempty),'Isi dua nama tokoh.')
  assert(Array.isArray(views)&&views.length&&views.every(v=>Array.isArray(v)&&v.length===2&&v.every(nonempty)),'Periksa views.')
  assert(Array.isArray(marks)&&marks.length,'Isi titik pemeriksaan.')
  let controls=''
  if(focus!==undefined){
    assert(focus&&typeof focus==='object'&&!Array.isArray(focus),'Periksa focus.')
    const {start,end,zoom=1.97,x=.5,y=.2}=focus
    assert([start,end].every(Number.isSafeInteger)&&start>=0&&start<end&&end<=frames,'Rentang focus di luar video.')
    assert([x,y,zoom].every(Number.isFinite)&&x>=0&&x<=1&&y>=0&&y<=1&&zoom>1&&zoom<=5,'Periksa x, y dan zoom.')
    controls=`<div class="focus" data-start="${start}" data-end="${end}" data-zoom="${zoom}" data-x="${x}" data-y="${y}">
      <button id="bagian" aria-pressed="false">Ulangi ekspresi · ${sec(start/fps)}–${sec(end/fps)} dtk</button>
      <button id="close" aria-pressed="false">Perbesar wajah</button></div>`
  }
  const links=views.map(([label,name])=>{
    assert(!/[\\/:]/.test(name)&&/\.mp4$/i.test(name),'Gunakan nama MP4 lokal saja.')
    const f=path.join(dir,name),stat=fs.statSync(f)
    assert(stat.isFile()&&stat.size>0,'File video kosong '+name)
    return [escapeHtml(label),escapeHtml(encodeURIComponent(name))]
  })
  const modes=links.map(([label,src],i)=>'<button data-file="'+src+'" aria-pressed="'+(i===0)+'">'+label+'</button>').join('')
  const list=marks.map(([i,label])=>{
    assert(Number.isInteger(i)&&i>=0&&i<frames&&nonempty(label),'Titik pemeriksaan di luar video atau tanpa keterangan.')
    return '<button data-pos="'+i+'">'+escapeHtml(label)+' <b>'+sec(i/fps)+'</b></button>'
  }).join('')
  const names=actors.map(escapeHtml)
  const values={series:escapeHtml(series),audio:escapeHtml(audio),title:names.join(' &amp; '),heading:names.join(' <em>&amp;</em> '),
    fps,frames,last:frames-1,time:sec(frames/fps),src:links[0][1],marks:list,modes,controls}
  const tpl=read(path.join(__dirname,'../assets/tinjau.html'))
  const html=tpl.replace(/\{\{([a-z]+)\}\}/g,(_,key)=>{assert(Object.hasOwn(values,key),key);return values[key]})
  const report=csvFile?audit(read(csvFile),fps,frames):null
  const output=path.join(dir,'Tinjau.html')
  fs.writeFileSync(output,html,{flag:'wx'})
  return {output,report}
}
module.exports={build,audit}
if(require.main===module){
  try{console.log(JSON.stringify(build(...process.argv.slice(2)),null,2))}
  catch(e){console.error(e.message);process.exitCode=1}
}
