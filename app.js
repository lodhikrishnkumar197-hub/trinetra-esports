import{auth,db}from"./firebase.js";
import{creditRef}from"./features.js";
import{GoogleAuthProvider,signInWithPopup,createUserWithEmailAndPassword,signInWithEmailAndPassword,onAuthStateChanged,signOut,EmailAuthProvider,reauthenticateWithCredential,updatePassword}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{doc,getDoc,setDoc,updateDoc,serverTimestamp,collection,onSnapshot,writeBatch}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const $=id=>document.getElementById(id),say=m=>$('msg').textContent=m,val=id=>$(id).value.trim();
const ERR={'auth/email-already-in-use':'Is number se account hai, Login dabayein','auth/invalid-credential':'Number ya password galat hai','auth/unauthorized-domain':'Firebase me apna GitHub domain jodein','auth/operation-not-allowed':'Firebase me ye login Enable karein'};
const fail=e=>say(ERR[e.code]||'Nahi hua: '+e.code);
function creds(){const m=val('m'),p=$('p').value;if(!/^[6-9]\d{9}$/.test(m))return say('Sahi 10 ank ka number daalein');if(p.length<6)return say('Password 6 se chhota hai');say('');return[m+'@mobile.trinetra.app',p]}
$('gg').onclick=()=>signInWithPopup(auth,Object.assign(new GoogleAuthProvider(),{customParameters:{prompt:'select_account'}})).catch(fail);
$('in').onclick=()=>{const c=creds();if(c)signInWithEmailAndPassword(auth,...c).catch(fail)};
$('up').onclick=()=>{const c=creds();if(c)createUserWithEmailAndPassword(auth,...c).catch(fail)};
$('out').onclick=()=>{if(confirm('Sign out karna hai?'))signOut(auth)};
const paint=(u,d)=>{const n=d.name||'Player',m=(u.email||'').endsWith('@mobile.trinetra.app')?u.email.split('@')[0]:'';$('av').textContent=n[0].toUpperCase();$('pname').textContent=$('sname').textContent=n;$('ptag').textContent=d.ign?'@'+d.ign:'';$('pphone').textContent=m?'+91 '+m:u.email||'';$('prole').textContent=d.role?'Role · '+d.role:'';$('smail').textContent=m?'Nahi joda':u.email||'';$('smob').textContent=m?'••••••'+m.slice(-4):'Nahi joda'};
const hasPw=()=>auth.currentUser.providerData.some(p=>p.providerId==='password');
$('cpw').onclick=()=>hasPw()?view('pp'):say('Google login me password Google se badalta hai');
$('pwsave').onclick=async()=>{const u=auth.currentUser,o=$('op').value,n=$('np').value;if(!o||n.length<6)return say('Purana password aur 6+ ka naya password daalein');
try{await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,o));await updatePassword(u,n);$('op').value=$('np').value='';view('ps');say('Password badal gaya ✔')}catch(e){fail(e)}};
$('ff').insertAdjacentHTML('afterend','<input id="mob" inputmode="numeric" maxlength="10" placeholder="Mobile number">');
$('mob').readOnly=true;
const okUid=x=>/^\d{6,12}$/.test(x);
$('save').onclick=async()=>{const name=val('name'),ign=val('ign'),ff=val('ff');if(!name||!ign||!okUid(ff))return say('Naam, game naam aur sahi UID daalein');
const u=auth.currentUser,ref=doc(db,'users',u.uid),role=$('role').value;
try{await updateDoc(ref,{name,ign,ffuid:ff})}catch(e){return fail(e)}
window.profile={...window.profile,name,ign,ffuid:ff};
try{await updateDoc(ref,{role});paint(u,{name,ign,role});say('Profile save ho gayi ✔')}catch(e){paint(u,{name,ign});say('Profile save hui, par role ke liye Firestore rules update karne honge')}};
// login ke baad profile poori karna zaroori
const closeCP=()=>$('cp')?.remove();
function completeProfile(u,d){closeCP();const mob=(u.email||'').endsWith('@mobile.trinetra.app');
const inp=(id,label,value,extra='')=>`<label style="display:block;margin:12px 0 4px">${label}</label><input id="${id}" ${extra} style="width:100%;box-sizing:border-box;padding:13px;border-radius:10px;border:1px solid #6b5f2a;background:#14130d;color:#fff;font-size:16px">`;
document.body.insertAdjacentHTML('beforeend',`<div id="cp" style="position:fixed;inset:0;z-index:9999;background:#0b0b08;color:#fff;overflow:auto;padding:24px"><div style="max-width:420px;margin:auto"><h2>Profile poori karein</h2>${inp('cpn','Name',d.name,'maxlength="40"')}${mob?'':inp('cpm','Mobile number',d.phone,'inputmode="numeric" maxlength="10"')}${inp('cpu','UID',d.ffuid,'inputmode="numeric" maxlength="12"')}${inp('cpg','Game name',d.ign,'maxlength="30"')}<p id="cpx" style="color:#ff8a80;min-height:20px"></p><button id="cps" class="gold" style="width:100%;padding:14px;border:0;border-radius:10px;background:#f3d15a;color:#000;font-weight:700">Save karein</button><button id="cpo" style="width:100%;margin-top:10px;padding:10px;border:0;background:none;color:#aaa">Sign out</button></div></div>`);
$('cpn').value=d.name||'';$('cpu').value=d.ffuid||'';$('cpg').value=d.ign||'';if(!mob){$('cpm').value=d.phone||'';$('cpm').readOnly=!!d.phone}
const err=m=>{$('cpx').textContent=m};
$('cpo').onclick=()=>signOut(auth);
$('cps').onclick=async()=>{const name=val('cpn'),ffuid=val('cpu'),ign=val('cpg'),phone=mob?u.email.split('@')[0]:val('cpm');
if(!name)return err('Name daalein');if(!/^[6-9]\d{9}$/.test(phone))return err('Sahi 10 ank ka mobile number daalein');if(!okUid(ffuid))return err('Sahi UID daalein (6 se 12 ank)');if(!ign)return err('Game name daalein');
$('cps').disabled=true;err('');
try{const pr=doc(db,'phones',phone),p=await getDoc(pr);
if(p.exists()&&p.data().uid!==u.uid){$('cps').disabled=false;return err('Is mobile number se pehle se account hai')}
const b=writeBatch(db);if(!p.exists())b.set(pr,{uid:u.uid});b.update(doc(db,'users',u.uid),{name,ign,ffuid,phone});await b.commit();
window.profile={...d,name,ign,ffuid,phone};$('name').value=name;$('ign').value=ign;$('ff').value=ffuid;$('mob').value=phone;paint(u,window.profile);closeCP()}
catch(e){$('cps').disabled=false;err('Save nahi hua: '+(e.code||e.message))}}}
onAuthStateChanged(auth,async u=>{$('boot').hidden=true;$('gate').hidden=!!u;view('pv');$('op').value=$('np').value='';if(!u){closeCP();$('prof').hidden=true;goHome()}$('adm').hidden=true;say('');if(!u)return;
try{const ref=doc(db,'users',u.uid);let s=await getDoc(ref);
if(!s.exists()){const mob=(u.email||'').endsWith('@mobile.trinetra.app'),num=mob?u.email.split('@')[0]:'';
// admin ne purane account hataye hon to purana login bahar
const rs=(await getDoc(doc(db,'settings','app'))).data()?.resetAt||0;
if(rs&&Date.parse(u.metadata?.lastSignInTime)<rs){await signOut(auth);return alert('Naya system chalu hua hai. Dubara login karein.')}
let pn;if(mob){pn=await getDoc(doc(db,'phones',num));if(pn.exists()&&pn.data().uid!==u.uid){await u.delete().catch(()=>signOut(auth));return alert('Is mobile number se pehle se account hai. Usi se login karein.')}}
let did;try{did=localStorage.getItem('tnd');if(!did){did=Date.now().toString(36)+Math.random().toString(36).slice(2);localStorage.setItem('tnd',did)}}catch{}
if(!did){await signOut(auth);return alert('Normal browser (Chrome) me kholein')}
const dev=await getDoc(doc(db,'devices',did));
if(dev.exists()&&dev.data().uid!==u.uid){await u.delete().catch(()=>signOut(auth));return alert('Is mobile par pehle se ek account hai. Usi se login karein.')}
const nb=writeBatch(db);if(!dev.exists())nb.set(doc(db,'devices',did),{uid:u.uid,at:serverTimestamp()});nb.set(ref,{device:did,name:u.displayName||'',phone:num,email:mob?'':u.email,method:mob?'mobile':'google',blocked:false,ts:serverTimestamp()});if(mob&&!pn.exists())nb.set(doc(db,'phones',num),{uid:u.uid});await nb.commit();await creditRef(u.uid);s=await getDoc(ref)}
const d=s.data();if(d.blocked){await signOut(auth);return alert('Aapka account block hai')}paint(u,d);$('role').value=d.role||'';$('name').value=d.name||'';$('ign').value=d.ign||'';$('ff').value=d.ffuid||'';$('mob').value=d.phone||'';window.profile=d;$('uid').textContent=u.uid;$('hello').textContent=d.blocked?'Aapka account block hai':'Login ho gaya ✔';
if(!(d.name&&d.ign&&d.ffuid&&d.phone))completeProfile(u,d);
$('adm').hidden=!(await getDoc(doc(db,'admins',u.uid))).exists()}catch(e){fail(e)}});

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');let T=[],stop;
const showProfile=()=>{window.closePage?.();$('home').hidden=true;$('list').hidden=true;$('prof').hidden=false;view('pv');document.querySelectorAll('#nav button').forEach((b,i)=>b.classList.toggle('on',i===4))};
document.querySelectorAll('#nav button')[4].onclick=showProfile;document.querySelector('header [aria-label="Profile"]').onclick=showProfile;
window.draw=()=>{const br=mode==='br',chips=(a,cur,v)=>`<div class="tabs">${a.map(x=>`<button class="${x===cur?'gold':''}" onclick="${v}='${x}';draw()">${x}</button>`).join('')}</div>`;
// match time ke 30 minute baad list se hat jata hai
const now=Date.now(),L=T.filter(t=>t.cat===mode&&(!br||t.mode===sub)&&!t.done&&t.at+30*60e3>now).sort((a,b)=>a.at-b.at),live=L.filter(t=>t.at<=now),up=L.filter(t=>t.at>now);
const pic=s=>/^data:image\/[\w+]+;base64,[A-Za-z0-9+\/=]+$/.test(s||'')?`<img class="full" src="${s}" alt="">`:'';
const match=t=>`<article class="match">${pic(t.banner)}<h3>${esc(t.title)}</h3><b>📅 ${new Date(t.at).toLocaleString('en-IN')}</b><div class="row stats" style="margin-top:10px"><div>ENTRY FEE<b>${t.fee?'₹'+esc(t.fee):'Free'}</b></div><div>PRIZE POOL<b style="color:#f3d15a">${t.prize?'₹'+esc(t.prize):'—'}</b></div><div>SLOTS<b>${window.filled?.[t.id]||0}/${esc(t.slots)}</b></div></div>${t.prizes||t.gifts||t.rules?`<details style="margin-bottom:10px"><summary>Prize aur rules</summary><p style="white-space:pre-wrap;margin-top:6px">${esc([t.prizes,t.gifts,t.rules].filter(Boolean).join('\n\n'))}</p></details>`:''}${window.booked?.has(t.id)?'<p>Booked ✔</p>':t.at<=now||t.closed?'<p>Booking band</p>':(window.filled?.[t.id]||0)>=t.slots?'<p>Slots full</p>':`<button class="join" data-a="join" data-v="${esc(t.id)}">JOIN</button>`}</article>`;
const part=(title,list)=>list.length?`<h2 style="margin-top:14px">${title}</h2>`+list.map(match).join(''):'';
$('list').innerHTML=`<button class="pill" onclick="goHome()">← Back</button><h2 style="margin-top:14px">${{br:'Battle Royale',lw:'Lone Wolf',cs:'CS',cu:'Custom'}[mode]}</h2>${br?chips(['Solo','Duo','Squad'],sub,'sub'):''}`+(part('🔴 Live match',live)+part('Upcoming match',up)||'<p style="padding:20px">Abhi koi match nahi hai.</p>')};
setInterval(()=>{if(!$('list').hidden&&!$('list').querySelector('details[open]'))window.draw()},60000);
onAuthStateChanged(auth,u=>{stop?.();T=[];if(u)stop=onSnapshot(collection(db,'tournaments'),s=>{T=s.docs.map(d=>({id:d.id,...d.data()}));if(!$('list').hidden)window.draw()},fail)});
