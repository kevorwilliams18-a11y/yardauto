const config={brand:'YardAuto',address:'18 Harbour Crest Avenue, Kingston 10',phone:'18765550148',accent:'#145bff',url:'https://ahdajtcrtcuffkyifzqf.supabase.co',key:'sb_publishable_JIqhr_CiRcSP0UT5Msiscw_R57HmJxk'}
document.body.style.setProperty('--blue',config.accent)
const E=x=>String(x??'').replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';'),money=x=>'J$'+Math.round(x).toLocaleString('en-US'),title=c=>c?[c.year,c.make,c.model].join(' '):'',
logo='<a class="logo" href="#"><svg viewBox="0 0 44 38" fill="#347bff"><path d="M0 3h10l8 12L13 23zM26 3h11L16 35H5zM34 15l10 20H33l-5-11z"/></svg><span>'+E(config.brand)+'<small>POWERED BY YARDCODE</small></span></a>',
btn=(label,fn,cl='')=>'<button type="button" class="'+cl+'" onclick="'+E(fn)+'">'+label+'</button>',
link=(label,path,cl='btn')=>'<a class="'+cl+'" href="#'+E(path)+'">'+label+'</a>',
field=(label,k=label,t='text',v='',extra='required')=>'<label>'+E(label)+'<input name="'+E(k)+'" type="'+t+'" value="'+E(v)+'" '+(t==='number'?'min="0" step="any" ':'maxlength="1500" ')+extra+'></label>',
sel=(label,k,opts,v='')=>'<label>'+label+'<select name="'+k+'">'+opts.map(o=>{let [key,text]=Array.isArray(o)?o:[o,o];return '<option value="'+E(key)+'" '+(key==v?'selected':'')+'>'+E(text)+'</option>'}).join('')+'</select></label>',
values=f=>Object.fromEntries(new FormData(f)),stages=['Awaiting review','Order confirmed','Vehicle purchased','Preparing for shipment','In transit','Arrived in Jamaica','Customs clearance','Preparing for collection','Ready for collection'],
slots=['10:00','12:00','14:00','16:00']
let cars=[],session,timer,renew
const get=id=>cars.find(c=>c.id===id)
function say(m){toast.textContent=m;clearTimeout(timer);timer=setTimeout(()=>toast.textContent='',4800)}
function modal(h){panel.innerHTML=h+'<p id="problem" role="alert"></p>';box.showModal();box.scrollTop=0}
function fail(e){if(box.open)document.querySelector('#problem').textContent=e.message;else say(e.message)}
window.onunhandledrejection=e=>fail(e.reason)
async function api(path,method='GET',body,auth=false){
let r=await fetch(config.url+(auth?'/auth/v1/':'/rest/v1/')+path,{method,headers:{apikey:config.key,'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.access_token}:{}),...(!auth&&method==='PATCH'?{Prefer:'return=representation'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)})
let s=await r.text(),v=s?JSON.parse(s):null
if(!r.ok)throw Error(r.status===409?'Conflict. Refresh and choose a different slot or record.':v?.msg||v?.message||v?.error_description||'Request failed. Try again.')
if(method==='PATCH'&&!v.length)throw Error('Record changed or access denied. Refresh and retry.')
return v}
async function inventory(){cars=(await api('stock?order=id')).map(r=>r.car)}
function form(h,action,submit='Send request',extra=''){
modal('<form id="entry">'+h+'<div class="actions sub"><button type="submit">'+submit+'</button>'+extra+'</div></form>')
entry.onsubmit=async e=>{e.preventDefault();let f=e.target,b=e.submitter;b.disabled=true;try{await action(values(f),f,b)}catch(x){fail(x)}finally{b.disabled=false}}}
function keep(v){session=v;clearTimeout(renew);renew=setTimeout(async()=>{try{keep(await api('token?grant_type=refresh_token','POST',{refresh_token:v.refresh_token},true))}catch{location.reload()}},(v.expires_in-90)*1000)}
function login(next=render){
form('<h2>Account access</h2><p>Demo only. Use sample details in requests. Sign in again after reloading.</p>'+field('Email','email','email')+field('Password','password','password','','required minlength="8"'),async(d,f,b)=>{
let v=await api(b.value==='new'?'signup':'token?grant_type=password','POST',d,true)
if(!v.access_token){modal('<h2>Check your email</h2><p>If registration is available, confirm your email, then return to sign in.</p>');return}
keep(v);box.close();await signed();await next()
},'Sign in','<button type="submit" value="new">Create account</button>'+btn('Forgot password','recover()'))}
function recover(){form('<h2>Reset password</h2>'+field('Email','email','email'),async d=>{await api('recover','POST',d,true);box.close();say('Check your email for a recovery link.')},'Send link')}
async function logout(){try{await api('logout?scope=local','POST',{},true)}finally{location.reload()}}
function ticket(r){return '<small>'+E(r.id.slice(0,8))+' · Updated '+new Date(r.updated).toLocaleString('en-JM',{timeZone:'America/Jamaica'})+'</small><h3>'+E(r.kind)+' · '+E(r.state)+'</h3>'+E(title(get(r.vehicle)))+' '+E(r.slot?.replace('T',' '))+(r.quote?'<p>Quotation · '+money(r.quote)+'</p>':'')+'<p style="white-space:pre-wrap">'+E(r.reply)+'</p>'+(r.kind==='Import'?'<b>'+E(r.info.Model)+' · '+stages[r.stage]+'</b><ol>'+stages.slice(1).map((x,i)=>'<li class="'+(i<r.stage?'mark':'muted')+'">'+x+'</li>').join('')+'</ol>':'')}
function authReturn(){
let p=new URLSearchParams(location.hash.slice(1))
if(p.has('access_token')||p.has('error')){history.replaceState(null,'',location.pathname)
if(p.get('type')==='recovery')form('<h2>New password</h2>'+field('Password','password','password','','required minlength="8"'),async d=>{session={access_token:p.get('access_token')};try{await api('user','PUT',d,true);box.close();say('Password updated. Sign in again.')}finally{session=null}},'Update password')
else say(p.get('error_description')||'Return to your account to sign in.')}}
