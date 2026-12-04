const emailLogin=login
login=function(next=render){
async function enter(code){
let [id,password]=code.trim().split('.')
if(!/^[0-9a-f]{16}$/.test(id)||!password)throw Error('Check your demo pass.')
keep(await api('token?grant_type=password','POST',{email:id+'@yardauto.invalid',password},true));box.close();await signed();await next()}
form('<h2>Customer access</h2><p>Create a private demo pass to save vehicles and track requests. Use fictional details only.</p><button type="button" class="blue sub" id="issue">Create demo pass</button>'+field('Returning visitor � private pass','pass','password'),d=>enter(d.pass),'Sign in with pass','<button type="button" id="team">Team email sign-in</button>')
team.onclick=()=>emailLogin(next)
issue.onclick=async e=>{
let b=e.currentTarget;b.disabled=true;b.textContent='Creating.'
try{
let r=await fetch(config.url+'/functions/v1/demo-pass',{method:'POST',headers:{apikey:config.key},signal:AbortSignal.timeout(25000)})
if(!r.ok)throw Error('Pass service unavailable ('+r.status+'). Retry later. Limited to 200 demo passes.')
let {code}=await r.json()
form('<h2>Save your pass</h2><p>Copy this to a password manager before continuing. Anyone with it can sign in. Lost passes cannot be recovered.</p>'+field('Private pass','pass','password',code,'readonly')+'<div class="actions sub"><button id="copyPass" type="button">Copy pass</button><button type="button" onclick="entry.pass.type=entry.pass.type===\'password\'?\'text\':\'password\'">Show / hide</button></div>',()=>enter(code),'Continue')
copyPass.onclick=async()=>{await navigator.clipboard.writeText(code);copyPass.textContent='Copied'}
}catch(err){fail(err)}finally{b.disabled=false;b.textContent='Create demo pass'}}}


