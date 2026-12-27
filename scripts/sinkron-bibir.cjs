// Build per-frame mouth opening, vowel rounding and delayed jaw tracks from the final isolated voice.
// Usage: node scripts/sinkron-bibir.cjs timing.json fonem.json
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))
const {min,max,round,exp}=Math
const clamp=x=>min(1,max(0,x))
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}

// Optional cues are in final video frames, after any retiming of the recording.
// Each cue contains the start of the rise, two hold points and the end of the fall.
function articulation(cues,frames){
  const channels=['bulat','lebar','rapat']
  assert(cues&&typeof cues==='object'&&!Array.isArray(cues)&&Object.keys(cues).every(k=>channels.includes(k)),'Periksa pengaturan artikulasi.')
  const curves=channels.map(key=>{
    const track=new Float32Array(frames)
    const marks=cues[key]===undefined?[]:cues[key]
    assert(Array.isArray(marks),'Periksa penanda '+key)
    for(const mark of marks){
      assert(Array.isArray(mark)&&mark.length===4&&mark.every(Number.isSafeInteger),'Gunakan empat indeks frame untuk '+key)
      const [a,b,c,d]=mark
      assert(0<=a&&a<b&&b<=c&&c<d&&d<frames,'Urutan atau rentang frame salah untuk '+key)
      for(let i=a;i<=d;i++)track[i]=max(track[i],smooth((i-a)/(b-a))*smooth((d-i)/(d-c)))
    }
    return track
  })
  const [rounding,stretch,closure]=curves
  return (i,[open,rounded,jaw],wide,sealed)=>{
    const seal=max(closure[i],smooth((sealed-.45)/.46))
    const round=max(rounded*(1-stretch[i]),rounding[i])
    const spread=max(wide*(1-rounding[i]),stretch[i])
    const scale=(1-seal)/max(1,round+spread)
    // Keep jaw motion independent even when the lips meet.
    return [clamp(open)*(1-seal),round*scale,clamp(jaw),spread*scale,seal]
  }
}
function generate(input){
  const dir=path.dirname(path.resolve(input))
  const {audio,alignment,clock,fps=60,frames,offset=0,sourceFps=60,artikulasi}=read(input)
  assert([fps,sourceFps].every(x=>Number.isFinite(x)&&x>0)&&Number.isSafeInteger(frames)&&frames>0&&Number.isFinite(offset),'Periksa fps, frames, sourceFps dan offset.')
  const shape=artikulasi===undefined?null:articulation(artikulasi,frames)
  const resolve=f=>path.resolve(dir,f)
  const {characters:c,character_start_times_seconds:a,character_end_times_seconds:b}=read(resolve(alignment))
  assert([c,a,b].every(Array.isArray)&&c.length>0&&c.length===a.length&&a.length===b.length,'Data waktu huruf tidak lengkap.')
  let warp=x=>x
  if(clock){
    const {lookup}=read(resolve(clock))
    assert(Array.isArray(lookup)&&lookup.length>0&&lookup.every((x,i)=>Number.isFinite(x)&&(!i||lookup[i-1]<=x)),'Peta waktu harus berurutan.')
    warp=x=>{
      let lo=0,hi=lookup.length
      while(lo<hi){const j=(lo+hi)>>1;if(lookup[j]<x*sourceFps)lo=j+1;else hi=j}
      return lo/fps
    }
  }
  const events=[]
  let tag=false
  for(let i=0;i<c.length;i++){
    assert(Number.isFinite(a[i])&&Number.isFinite(b[i])&&b[i]>=a[i]&&(!i||a[i]>=a[i-1]),'Waktu huruf tidak valid di '+i)
    if(c[i]==='['){tag=true;continue}
    if(c[i]===']'){tag=false;continue}
    if(tag||!/^[a-z]$/i.test(c[i]))continue
    const t=warp(a[i]),d=min(.145,max(.015,warp(b[i])-t)),ch=c[i].toLowerCase()
    events.push([t+offset-.017+d*.44,max(.022,.018+d*.37),ch])
  }
  assert(events.some(([t])=>t>=-.1&&t<frames/fps),'Tidak ada ujaran dalam rentang frame.')
  events.sort((a,b)=>a[0]-b[0])
  const rate=16000
  const wave=execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-nostdin','-i',resolve(audio),'-vn','-t',String(frames/fps+.12),'-ar',String(rate),'-ac','1','-f','s16le','-'],{maxBuffer:Math.ceil((frames/fps+1)*2*rate)})
  assert(wave.length>0,'Audio kosong.')
  let start=0
  const raw=Array.from({length:frames},(_,i)=>{
    const t=i/fps,n=round((t+.024)*rate)
    let energy=0,total=0,open=0,rounded=0,sealed=0,wide=0
    for(let j=max(0,n-263);j<min(n+280,wave.length/2);j+=2)energy+=(wave.readInt16LE(j*2)/32768)**2
    const gain=min(1,(energy/271)**.243*3.65)
    while(start<events.length&&events[start][0]<t-.65)start++
    for(let j=start;j<events.length&&events[j][0]<t+.65;j++){
      const [time,width,ch]=events[j],k=exp(-.5*((t-time)/width)**2)
      total+=k;open+=k*(({a:1,i:.37,e:.65,u:.55,o:.8})[ch]??.21)
      if('ou'.includes(ch))rounded+=k
      if('ei'.includes(ch))wide+=k
      if('mbp'.includes(ch))sealed=max(sealed,k)
    }
    const pair=[min(1,open/max(.55,total)*1.36)*(1-sealed)*gain,rounded/max(total,.45)*gain]
    if(shape)pair.push(wide/max(total,.45)*gain,sealed)
    return pair
  })
  function filter(i,sigma,channel){
    sigma*=fps/60
    const extent=Math.ceil(3*sigma)
    let sum=0,wt=0
    for(let j=-extent;j<=extent;j++){
      const w=exp(-.5*(j/sigma)**2)
      sum+=w*raw[min(frames-1,max(i+j,0))][channel];wt+=w
    }
    return sum/wt
  }
  return raw.map((row,i)=>{
    const base=[filter(i,2/3,0),filter(i,1,1),filter(i,2,0)]
    return shape?shape(i,base,filter(i,1,2),row[3]):base
  })
}
module.exports=generate
module.exports.articulation=articulation
if(require.main===module){
 try{
  const [input,output]=process.argv.slice(2)
  assert(input&&output,'Berikan timing.json dan tujuan fonem.json.')
  const result=generate(input)
  fs.writeFileSync(output,JSON.stringify(result),{flag:'wx'})
  console.log(result.length+' frame')
 }catch(e){console.error(e.message);process.exitCode=1}
}
