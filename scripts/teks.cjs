// node scripts/teks.cjs Timing.json Teks.mov
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas')
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
if(!process.argv[2]||!process.argv[3])throw Error('node scripts/teks.cjs Timing.json Teks.mov')
const out=path.resolve(process.argv[3])
const {sub,duration,accent:highlights=[]}=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
if(!Number.isFinite(duration)||duration<=0||!Array.isArray(sub)||!sub.length||!Array.isArray(highlights))throw Error('Invalid timeline')
let prev=0
for(let [a,b,s] of sub){
 if(!Number.isFinite(a)||!Number.isFinite(b)||a<prev||b<=a||b>duration+.001||typeof s!=='string'||!s.trim()||s.includes('[')||s.includes(']'))throw Error('Check phrase at '+a)
 prev=b
}
if(!GlobalFonts.registerFromPath(path.join(__dirname,'../assets/nunito-latin-900-normal.woff2'),'Round'))throw Error('Font missing')
const {min,max,round}=Math
const sat=x=>min(1,max(0,x)),S=x=>sat(x)**2*(3-2*sat(x))
function title(str){
 const tile=createCanvas(2160,312),a=tile.getContext('2d')
 a.scale(3.75,3.75);a.font='900 44px Round';a.textAlign='center'
 let m=a.measureText(str),scale=min(1,482/m.width)
 a.translate(288,39);a.scale(scale,scale)
 let y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 a.lineJoin='round';a.lineCap='round';a.strokeStyle='#060612'
 a.shadowColor='#040410cf';a.shadowBlur=14;a.shadowOffsetY=20;a.lineWidth=10.3;a.strokeText(str,0,y)
 a.shadowColor='transparent';a.strokeText(str,0,y+1.6);a.strokeText(str,0,y)
 a.fillStyle=a.strokeStyle='#f9faff';a.lineWidth=.87;a.strokeText(str,0,y);a.fillText(str,0,y)
 return tile
}

async function render(){
 const layer=createCanvas(1080,192),c=layer.getContext('2d'),count=round(duration*60)
 let banner='',tile
 const writer=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','1080x192','-r','60','-i','pipe:0','-an','-c:v','qtrle','-pix_fmt','argb',out],{stdio:['pipe','inherit','inherit']})
 const end=once(writer,'exit')
 let old='!',buf
 for(let i=0;i<count;i++){
   const t=i/60
   let [a,b,s]=sub.find(([a,b])=>t>=a&&t<b)||[0,0,'']
   const age=i-round(60*a)
   let key=s+'@'+(s?min(13,age):0)
   if(key!==old){
    c.resetTransform();c.clearRect(0,0,1080,192)
    if(s){
     if(banner!==s){banner=s;tile=title(s.replace(/[,.]$/,'').replace(/…/g,'...'))}
     const accent=highlights.includes(s)
     const q=.936+(.078+(accent?.029:0))*S(age/5.5)-(.014+(accent?.029:0))*S((age-5.5)/6.7)
     c.translate(540,89+10*(1-S(age/6.4)));c.scale(q/2,q/2)
     c.drawImage(tile,-1080,-146)
    }
    buf=Buffer.from(layer.data())
    // Convert the premultiplied RGBA canvas edge to straight alpha for FFmpeg.
    if(s)for(let n=3;n<buf.length;n+=4){const a=buf[n];if(a&&a<255){
      const k=255/a
      for(let j=n-3;j<n;j++)buf[j]=min(255,round(buf[j]*k))
    }}
    old=key
   }
   if(!writer.stdin.write(buf))await once(writer.stdin,'drain')
 }
 writer.stdin.end()
 const [status]=await end
 if(status)throw Error('Failed writing caption layer')
 console.log('OK',count,sub.length)
}
render().catch(e=>{console.error(e);process.exitCode=1})
