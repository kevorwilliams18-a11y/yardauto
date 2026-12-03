bar.innerHTML=logo+'<b>Staff desk</b>'
let staff=false,list=[],page=0
async function signed(){staff=await api('rpc/is_staff','POST',{})}
async function render(){
if(!staff){app.innerHTML='<section><h1>Staff access</h1><p>Verified dealership accounts only.</p>'+(session?'Access denied. '+btn('Sign out','logout()'):btn('Sign in','login()','blue'))+'</section>';return}
app.innerHTML='<section><div class="row"><h1>Dealership desk</h1><div class="actions">'+link('Requests','')+link('Inventory','stock')+btn('Refresh','render()')+btn('Sign out','logout()')+'</div></div><div id="work">Loading…</div></section>'
let target=work;try{await inventory()
if(location.hash==='#stock'){target.innerHTML=btn('Add listing','edit()','blue')+'<div class="grid">'+cars.map(c=>'<article><small>'+c.id+' · '+E(c.status)+'</small><h3>'+E(title(c))+'</h3><p>'+money(c.price)+'</p>'+btn('Edit',"edit('"+c.id+"')")+' <a href="./#'+c.id+'" target="_blank" rel="noopener">Public listing</a></article>').join('')+'</div>';return}
let rows=await api('tickets?select=id,kind,state,updated,slot,vehicle,quote,reply,stage&order=updated.desc&limit=25&offset='+page*25)
target.innerHTML='<h2>Customer requests</h2>'+(rows.map(r=>'<article>'+ticket({...r,info:{}})+btn('Review & reply',"review('"+r.id+"')",'blue')+'</article>').join('')||'No requests here.')+'<div class="actions sub">'+(page?btn('Previous','page--;render()'):'')+(rows.length===25?btn('Next','page++;render()'):'')+'</div>'
}catch(e){target.textContent=e.message}}
async function review(id){
modal('Loading request…')
let [r]=await api('tickets?id=eq.'+id),drive=r.kind==='Test drive'
form('<h2>'+E(r.kind)+'</h2>'+E(title(get(r.vehicle)))+'<dl>'+Object.entries(r.info).map(([k,v])=>'<dt>'+E(k)+'</dt><dd style="overflow-wrap:anywhere">'+(k==='photos'&&Array.isArray(v)?v.slice(0,4).filter(x=>typeof x==='string'&&x.startsWith('data:image/jpeg;base64,')).map(x=>'<img class="wide" alt="Trade-in" src="'+E(x)+'">').join(''):E(typeof v==='string'?v:''))+'</dd>').join('')+'</dl>'+sel('Status','state',['Pending','Reviewing',...(['Test drive','Reservation'].includes(r.kind)?['Confirmed']:[]),...(drive?['Rescheduled']:[]),'Declined','Closed'],r.state)+(drive?field('Appointment · Jamaica time (10, 12, 14 or 16)','slot','datetime-local',r.slot):'')+(r.kind==='Import'?sel('Arrival stage','stage',stages.map((x,i)=>[i,x]),r.stage):'')+field('Quotation · JMD (optional)','quote','number',r.quote,'')+'<label>Customer notification<textarea required name="reply" maxlength="3000">'+E(r.reply)+'</textarea></label><small>Replaces the previous update. No financing approvals or payments.</small>',async d=>{d.quote=d.quote||null;await api('tickets?id=eq.'+id+'&updated=eq.'+encodeURIComponent(r.updated),'PATCH',d);box.close();await render()},'Publish update')}
function edit(id){
let c=get(id)||{},numbers=['price','year','km','seats','previous']
form('<h2>'+ (id?'Edit listing':'New listing')+'</h2><p>Stock ID starts with YA and 3–8 digits. Images use comma-separated HTTPS links. Video accepts a direct HTTPS MP4 link.</p><div class="fields">'+Object.keys(sample[0]).map(k=>k==='featured'?sel(k,k,['true','false'],String(c[k]||false)):k==='status'?sel(k,k,['Available','Reserved','Sold','Incoming'],c[k]):field(k,k,numbers.includes(k)?'number':k==='arrival'?'date':'text',c[k]??'',k==='id'&&id?'readonly':['video','history','previous'].includes(k)?'':'required')).join('')+'</div>',async d=>{
for(let k of numbers)d[k]=Number(d[k]);d.featured=d.featured==='true'
if(!/^YA\d{3,8}$/.test(d.id)||!d.price||d.year<1900||!d.seats||!d.images.split(',').every(x=>/^(https:\/\/\S+|\d+b?\.jpg)$/.test(x.trim()))||d.video&&!d.video.startsWith('https://'))throw Error('Check ID, media links, year, seats and price.')
if(id&&c.status==='Reserved'&&d.status==='Available'&&(await api('tickets?select=id&vehicle=eq.'+id+'&kind=eq.Reservation&state=eq.Confirmed')).length)throw Error('Close the confirmed reservation first.')
await api(id?'stock?id=eq.'+id+'&car->>status=eq.'+c.status:'stock',id?'PATCH':'POST',{id:d.id,car:d});box.close();await render()},'Publish listing')}
window.onhashchange=render
setInterval(()=>{if(staff&&!document.hidden&&!box.open&&!location.hash&&!page)render()},60000)
render()
