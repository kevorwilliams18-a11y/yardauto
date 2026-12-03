const stillTour=tour
tour=async function(id){
let c=get(id),canvas=document.createElement('canvas')
if(c.video||!canvas.captureStream||pics(c).some(x=>x.startsWith('https')))return stillTour(id)
modal('<h2>Illustrated tour</h2><video id="clip" autoplay muted playsinline aria-label="Exterior and specification overview"></video><div class="actions">'+btn('Pause / play','clip.paused?clip.play():clip.pause()')+btn('Replay',"tour('"+id+"')")+'</div><small>Animated sample imagery. Full details appear under Specifications.</small>')
let v=clip,ctx=canvas.getContext('2d'),images=await Promise.all(pics(c).map(async src=>{let i=new Image;i.src=src;await i.decode();return i}))
canvas.width=960;canvas.height=720
let stream=canvas.captureStream(24),time=0,prev=performance.now(),lines=[title(c),c.engine+'   /   '+c.drive,c.gear+'   /   '+c.km.toLocaleString()+' km',money(c.price)+'   /   '+c.status]
v.srcObject=stream;v.muted=true
function draw(now){
if(!box.open||!v.isConnected){stream.getTracks().forEach(t=>t.stop());return}
if(!v.paused)time+=Math.min(100,now-prev);prev=now
if(time>=14000){time=0;v.pause()}
let n=Math.floor(time/3500),z=1+.075*(time%3500)/3500
ctx.drawImage(images[n%images.length],480*(1-z),340*(1-z),960*z,680*z)
ctx.fillStyle='#0b101a';ctx.fillRect(0,600,960,120);ctx.fillStyle='#397bff';ctx.fillRect(0,600,960*time/14000,6);ctx.fillStyle='white';ctx.font='bold 35px Arial';ctx.fillText(lines[n],36,674,890)
requestAnimationFrame(draw)}
draw(prev);v.play().catch(()=>{})}
