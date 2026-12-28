import{auth,db}from"./firebase.js";
import{onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{doc,getDoc,setDoc,updateDoc,addDoc,collection,query,where,orderBy,limit,onSnapshot,serverTimestamp,writeBatch,increment,runTransaction}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const say=m=>window.soon(m),img=s=>/^data:image\//.test(s||'')?s:'';
const ref=new URLSearchParams(location.search).get('ref');
try{if(ref)localStorage.setItem('tnref',ref)}catch{}
let me,W={bal:0,bonus:0},mine={},rooms={},T={},pay={},banner={},chat=[],page='',period=0,earn=[],notes=[],wds=[],adds=[],links={},wdQr='',payShot='',subs=[],roomSubs={};

export async function creditRef(uid){let by;try{by=localStorage.getItem('tnref')}catch{}if(!by||by===uid)return;
 const n=1+Math.floor(Math.random()*3),b=writeBatch(db);
 b.set(doc(db,'referrals',uid),{by,amt:n,at:serverTimestamp()});b.update(doc(db,'wallets',by),{bonus:increment(n),lastRef:uid});
 try{await b.commit();localStorage.removeItem('tnref')}catch(e){console.warn(e)}}

const day=ms=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
const todayBooking=()=>Object.values(mine).find(b=>b.at&&day(b.at.toMillis())===day(Date.now()));
const claimed=()=>W.lastClaim&&day(W.lastClaim.toMillis())===day(Date.now());

let info='help';
const total=()=>(W.bal||0)+(W.bonus||0),newest=a=>[...a].sort((x,y)=>(y.ts||y.at)?.toMillis()-(x.ts||x.at)?.toMillis());
const shotOf=r=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(r.shot||'')?`<details><summary>Screenshot dekhein</summary><img class="full" src="${r.shot}" alt=""></details>`:'';
const history=(t,a)=>a.length?`<h2 style="margin-top:16px">${t}</h2>`+newest(a).map(r=>`<p class="card wide"><span>₹${esc(r.amt)}</span><b>${{pending:'Pending',approved:'Approve ✔',paid:'Payment ho gaya ✔',rejected:'Reject'}[r.status]||''}</b></p>${shotOf(r)}`).join(''):'';
const INFO={help:['Help & FAQ','<p class="card">Match book karne ke liye Home → mode chunein → Upcoming → JOIN.</p><p class="card">Room ID/Password match se 5–10 minute pehle Room Info me aata hai.</p><p class="card">Add cash request admin check karke approve karta hai.</p><p class="card">Withdraw kam se kam ₹40. Admin payment karke confirm karta hai.</p>'],
 rules:['Game rules','<p class="card">Hack, emulator ya teaming karne par account block ho sakta hai.</p><p class="card">Har match ke apne rules match card me "Prize aur rules" me likhe hain.</p><p class="card">Ek mobile par ek hi account.</p>'],
 terms:['Terms & Privacy','<p class="card">Aapka naam, mobile/email, game UID aur payment details sirf tournament chalane ke liye rakhe jate hain.</p><p class="card">Galat jankari ya fraud par account band ho sakta hai.</p>']};
const V={
 banner:()=>[banner.title||'Trinetra Esports',`${img(banner.img)?`<img class="full" src="${banner.img}" alt="">`:''}<p class="card pre">${esc(banner.details||'Event ki details jald aayengi.')}</p>`],
 cash:()=>['Wallet',`<p class="card">Wallet: <b>₹${total()}</b></p><div class="tabs"><button class="gold">Add cash</button><button data-a="go" data-v="withdraw">Withdraw</button><button data-a="go" data-v="redeem">Redeem code</button></div>${pay.upi||pay.qr?`<div class="card ctr">${img(pay.qr)?`<img class="qr" src="${pay.qr}" alt="Payment QR">`:''}<p>UPI ID: <b>${esc(pay.upi)}</b></p></div><input id="amt" type="number" inputmode="numeric" min="10" placeholder="Amount (kam se kam ₹10)"><button class="pill" data-a="upi">UPI app se pay karein</button><input id="utr" inputmode="numeric" maxlength="12" placeholder="Payment ke baad 12 ank ka UTR number"><label class="card wide"><span>📷 <b>${payShot?'Screenshot lag gaya ✔':'Payment ka screenshot lagayein'}</b></span><input id="pshot" type="file" accept="image/*" style="max-width:130px"></label><button class="gold big" data-a="pay">Request bhejein</button><p class="hint">Admin payment check karke wallet me paise jodega.</p>`:'<p class="card">Admin ne abhi QR / UPI ID nahi dala.</p>'}${history('Meri add cash requests',adds)}`],
 withdraw:()=>['Withdraw',`<p class="card">Wallet: <b>₹${total()}</b></p><input id="wamt" type="number" inputmode="numeric" min="40" placeholder="Amount (kam se kam ₹40)"><input id="wupi" placeholder="Aapka UPI ID (name@bank)"><label class="card wide"><span>📷 <b>${wdQr?'QR chun liya ✔':'Apna QR code chunein'}</b></span><input id="wqr" type="file" accept="image/*" style="max-width:130px"></label><button class="gold big" data-a="withdraw">Withdraw request bhejein</button>${history('Meri withdraw requests',wds)}`],
 redeem:()=>['Redeem code',`<input id="code" maxlength="20" placeholder="Code yahan likhein" style="text-transform:uppercase"><button class="gold big" data-a="redeem">Redeem karein</button>`],
 notes:()=>['Notifications',newest(notes).map(n=>`<p class="card"><b>${esc(n.title)}</b><br>${esc(n.x)}<br><small>${n.ts?new Date(n.ts.toMillis()).toLocaleString('en-IN'):''}</small></p>`).join('')||'<p class="card">Abhi koi notification nahi.</p>'],
 info:()=>INFO[info],
 refer:()=>{const l=location.origin+location.pathname+'?ref='+me.uid;return['Refer & earn',`<p class="card">Dost aapke link se naya account banaye to aapko ₹1–3 bonus milega.</p><p class="card brk">${esc(l)}</p><button class="gold big" data-a="share">Link bhejein</button>`]},
 daily:()=>['Daily reward',`<p class="card">Jis din aap match book karein, us din ₹1 claim kar sakte hain.</p><p class="card">${claimed()?'Aaj ka reward mil gaya ✔':todayBooking()?'Aaj ki booking mil gayi ✔':'Aaj abhi booking nahi hai'}</p>${!claimed()&&todayBooking()?'<button class="gold big" data-a="claim">₹1 Claim karein</button>':''}`],
 room:()=>['Room ID / Password',Object.keys(mine).map(id=>{const t=T[id]||{},r=rooms[id];if(t.done)return'';return`<article class="match"><h3>${esc(t.title||'Match')}</h3><p>📅 ${t.at?new Date(t.at).toLocaleString('en-IN'):''}</p>${r?`<p class="card">ID: <b>${esc(r.rid)}</b> <button class="pill" data-a="copy" data-v="${esc(r.rid)}">Copy</button><br><br>Password: <b>${esc(r.pass)}</b> <button class="pill" data-a="copy" data-v="${esc(r.pass)}">Copy</button></p>`:'<p class="card">ID/Password match se 5–10 minute pehle yahan aayega.</p>'}</article>`}).join('')||'<p class="card">Pehle koi match book karein.</p>'],
 team:()=>['Team Finder',`<div id="msgs">${chat.map(m=>`<div class="bub${m.uid===me.uid?' mine':''}"><b>${esc(m.name)}</b><p>${esc(m.text)}</p></div>`).join('')||'<p class="card">Pehla message aap bhejein.</p>'}</div><div class="send"><input id="ct" maxlength="300" placeholder="Message likhein"><button class="gold" data-a="send">Bhejein</button></div>`],
 ranks:()=>{const from=[new Date().setHours(0,0,0,0),Date.now()-7*864e5,Date.now()-30*864e5,0][period],m=new Map;for(const e of earn){if(!e.amt||(e.at?.toMillis()||Date.now())<from)continue;const x=m.get(e.uid)||{n:e.name,v:0};x.v+=e.amt;m.set(e.uid,x)}
 return['Ranks',`<div class="tabs">${['Today','1 Week','1 Month','All time'].map((x,i)=>`<button class="${i===period?'gold':''}" data-a="period" data-v="${i}">${x}</button>`).join('')}</div>`+([...m.values()].sort((a,b)=>b.v-a.v).slice(0,50).map((x,i)=>`<p class="card wide"><span><b>#${i+1}</b> ${esc(x.n)}</span><b>₹${x.v}</b></p>`).join('')||'<p class="card">Abhi koi rank nahi hai. Total income ₹0</p>')]}
};
function render(){if(!page||!me)return;const keep={};['amt','utr','ct','wamt','wupi','code'].forEach(i=>$(i)&&(keep[i]=$(i).value));const focus=document.activeElement?.id;
 const[t,h]=V[page]();$('page').innerHTML=`<button class="pill" onclick="goHome()">← Back</button><h2 style="margin-top:14px">${esc(t)}</h2>${h}`;
 for(const i in keep)if($(i))$(i).value=keep[i];if(focus&&$(focus))$(focus).focus()}
window.openPage=(p,nav)=>{if(!me)return;page=p;['home','list','prof'].forEach(i=>$(i).hidden=true);$('page').hidden=false;render();
 document.querySelectorAll('#nav button').forEach((b,i)=>b.classList.toggle('on',i===nav));scrollTo(0,p==='team'?document.body.scrollHeight:0)};
window.closePage=()=>{page='';$('page').hidden=true};

const stats=()=>{const ids=Object.keys(mine),done=ids.filter(i=>T[i]?.done).length;$('s1').textContent=ids.length;$('s2').textContent=ids.length-done;$('s3').textContent=done};
const money=()=>{$('wal').textContent='₹'+total()+' ＋';$('s4').textContent=total()};
const redraw=()=>{if(!$('list').hidden)window.draw()};

async function act(a,el){
 if(a==='period'){period=+el.dataset.v;return render()}
 if(a==='copy'){await navigator.clipboard.writeText(el.dataset.v);return say('Copy ho gaya')}
 if(a==='upi'||a==='pay'){const amt=Number($('amt').value);if(!Number.isInteger(amt)||amt<10)return say('Kam se kam ₹10 daalein');
  if(a==='upi')return location.href=`upi://pay?pa=${encodeURIComponent(pay.upi)}&pn=Trinetra%20Esports&am=${amt}&cu=INR`;
  const utr=$('utr').value.trim();if(!/^\d{12}$/.test(utr))return say('12 ank ka sahi UTR daalein');
  el.disabled=true;try{await setDoc(doc(db,'payments',utr),{uid:me.uid,amt,status:'pending',at:serverTimestamp(),...(payShot?{shot:payShot}:{})})}
  catch(e){el.disabled=false;return say(e.code==='permission-denied'?'Request nahi gayi: ye UTR pehle use ho chuka hai ya account me dikkat hai':'Nahi hua: '+(e.code||e.message))}
  payShot='';$('amt').value=$('utr').value='';render();return say('Request chali gayi ✔')}
 if(a==='share'){const url=location.origin+location.pathname+'?ref='+me.uid;if(navigator.share)return navigator.share({title:'Trinetra Esports',url}).catch(()=>{});await navigator.clipboard.writeText(url);return say('Link copy ho gaya')}
 if(a==='claim'){const b=todayBooking();await updateDoc(doc(db,'wallets',me.uid),{bonus:increment(1),lastClaim:serverTimestamp(),claimTid:b.tid});return say('₹1 mil gaya ✔')}
 if(a==='send'){const text=$('ct').value.trim();if(!text)return;$('ct').value='';
  await addDoc(collection(db,'chat'),{uid:me.uid,name:$('pname').textContent.slice(0,40),text,at:serverTimestamp()})}
 if(a==='go')return openPage(el.dataset.v);
 if(a==='join'){const id=el.dataset.v,fee=T[id]?.fee||0,p=window.profile||{};
  if(!(p.name&&p.ign&&p.ffuid&&p.phone)){document.querySelectorAll('#nav button')[4].click();view('pe');return say('Pehle naam, game naam, UID aur mobile save karein')}
  if(fee&&total()<fee){openPage('cash');return say('Wallet me ₹'+fee+' chahiye')}
  if(fee&&!confirm('Entry fee ₹'+fee+' wallet se kategi. Book karein?'))return;el.disabled=true;
  try{await runTransaction(db,async x=>{const wr=doc(db,'wallets',me.uid),w=(await x.get(wr)).data();
   x.set(doc(db,'bookings',id+'_'+me.uid),{tid:id,uid:me.uid,fee,at:serverTimestamp()});x.set(doc(db,'counters',id),{n:increment(1)},{merge:true});
   if(fee){const c=Math.min(w.bal,fee);x.update(wr,{bal:w.bal-c,bonus:w.bonus-(fee-c),lastBook:id})}});say('Slot book ho gaya ✔')}catch(e){el.disabled=false;say('Book nahi hua: slot full ya booking band')}}
 if(a==='withdraw'){const amt=Number($('wamt').value),upi=$('wupi').value.trim();
  if(!Number.isInteger(amt)||amt<40)return say('Kam se kam ₹40 daalein');if(amt>total())return say('Wallet me itne paise nahi hain');
  if(!/^[\w.-]+@\w+$/.test(upi))return say('Sahi UPI ID daalein');if(!wdQr)return say('Apna QR code chunein');
  const r=doc(collection(db,'withdrawals'));el.disabled=true;
  try{await runTransaction(db,async x=>{const wr=doc(db,'wallets',me.uid),w=(await x.get(wr)).data(),c=Math.min(w.bal,amt);if(w.bal+w.bonus<amt)throw Error('kam');
   x.set(r,{uid:me.uid,name:$('pname').textContent.slice(0,40),amt,upi,qr:wdQr,status:'pending',at:serverTimestamp()});x.update(wr,{bal:w.bal-c,bonus:w.bonus-(amt-c),lastWd:r.id})});
   wdQr='';$('wamt').value=$('wupi').value='';say('Request chali gayi ✔');render()}finally{el.disabled=false}}
 if(a==='redeem'){const code=$('code').value.trim().toUpperCase();if(!/^[A-Z0-9]{4,20}$/.test(code))return say('Sahi code daalein');
  try{const amt=await runTransaction(db,async x=>{const cr=doc(db,'codes',code),c=(await x.get(cr)).data(),wr=doc(db,'wallets',me.uid),w=(await x.get(wr)).data();
   if(!c||!c.active||c.used>=c.max)throw Error('band');x.set(doc(db,'redemptions',code+'_'+me.uid),{uid:me.uid,code,amt:c.amt,at:serverTimestamp()});x.update(cr,{used:c.used+1});x.update(wr,{bonus:w.bonus+c.amt,lastCode:code});return c.amt});
   $('code').value='';say('₹'+amt+' wallet me jud gaye ✔')}catch(e){say('Code galat hai, khatam ho gaya ya aap use kar chuke hain')}}
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el)act(el.dataset.a,el).catch(x=>say('Nahi hua: '+(x.code||x.message)))});

const nav=document.querySelectorAll('#nav button');
nav[1].onclick=()=>openPage('room',1);nav[2].onclick=()=>openPage('team',2);nav[3].onclick=()=>openPage('ranks',3);
document.querySelector('header [aria-label="Notifications"]').onclick=()=>openPage('notes');
const shrink=async(file,max)=>{const i=await createImageBitmap(file),k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)};
document.addEventListener('change',e=>{const id=e.target.id,file=e.target.files?.[0];if(!file||(id!=='wqr'&&id!=='pshot'))return;shrink(file,id==='wqr'?600:1000).then(d=>{if(id==='wqr')wdQr=d;else payShot=d;render()}).catch(()=>say('Ye photo nahi khuli'))});
/* index.html ke baaki buttons */
const btn=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes(t));
btn('Redeem code').onclick=()=>openPage('redeem');
[['Help & FAQ','help'],['Game rules','rules'],['Terms & Privacy','terms']].forEach(([t,k])=>btn(t).onclick=()=>{info=k;openPage('info')});
const open=k=>links[k]?window.open(links[k],'_blank','noopener'):say('Admin ne abhi link nahi dala');
btn('WhatsApp support').onclick=()=>open('wa');
document.querySelectorAll('#soc button').forEach((b,i)=>b.onclick=()=>open(['yt','ig','dc','wa'][i]));
btn('Mobile number').onclick=()=>say('Mobile number account banate waqt judta hai');
[...document.querySelectorAll('.grp button')].find(b=>b.firstElementChild?.textContent==='Email').onclick=()=>say('Email Google login se judta hai');
document.querySelectorAll('#pro button span').forEach((x,i)=>x.textContent=['Wallet me paise','₹1–3 reward','Booking par ₹1'][i]);
$('wal').onclick=()=>openPage('cash');
document.querySelectorAll('#pro button').forEach((b,i)=>b.onclick=()=>openPage(['cash','refer','daily'][i]));
const hero=document.querySelector('.hero');hero.onclick=()=>openPage('banner');hero.querySelector('button').onclick=null;

const watch=(r,f)=>subs.push(onSnapshot(r,f,e=>console.warn(e)));
onAuthStateChanged(auth,async u=>{subs.forEach(s=>s());Object.values(roomSubs).forEach(s=>s());subs=[];roomSubs={};me=u;mine={};rooms={};window.booked=new Set;window.filled={};earn=[];notes=[];wds=[];adds=[];wdQr='';payShot='';W={bal:0,bonus:0};chat=[];closePage();if(!u)return;
 const w=doc(db,'wallets',u.uid);try{if(!(await getDoc(w)).exists())await setDoc(w,{bal:0,bonus:0})}catch(e){console.warn(e)}
 watch(w,s=>{if(s.exists())W=s.data({serverTimestamps:'estimate'});money();render()});
 watch(doc(db,'settings','pay'),s=>{pay=s.data()||{};if(page==='cash')render()});
const rows=s=>s.docs.map(d=>d.data({serverTimestamps:'estimate'}));let first=true;
 watch(collection(db,'users',u.uid,'notifs'),s=>{const n=rows(s);if(!first&&n.length>notes.length)say('🔔 '+newest(n)[0].title);first=false;notes=n;if(page==='notes')render()});
 watch(query(collection(db,'withdrawals'),where('uid','==',u.uid)),s=>{wds=rows(s);if(page==='withdraw')render()});
 watch(query(collection(db,'payments'),where('uid','==',u.uid)),s=>{adds=rows(s);if(page==='cash')render()});
 watch(collection(db,'earnings'),s=>{earn=rows(s);if(page==='ranks')render()});
 watch(collection(db,'counters'),s=>{window.filled=Object.fromEntries(s.docs.map(d=>[d.id,d.data().n]));redraw()});
 watch(doc(db,'settings','links'),s=>{links=s.data()||{};if(!/^https:\/\//.test(links.wa||''))delete links.wa;for(const k in links)if(!/^https:\/\//.test(links[k]))delete links[k]});
 watch(doc(db,'settings','banner'),s=>{banner=s.data()||{};if(img(banner.img)){hero.style.background=`url(${banner.img}) center/cover`;hero.classList.add('custom')}});
 watch(collection(db,'tournaments'),s=>{T={};s.docs.forEach(d=>T[d.id]=d.data());stats();render()});
 watch(query(collection(db,'bookings'),where('uid','==',u.uid)),s=>{s.docs.forEach(d=>{const b=d.data({serverTimestamps:'estimate'});mine[b.tid]=b;window.booked.add(b.tid);
  if(!roomSubs[b.tid])roomSubs[b.tid]=onSnapshot(doc(db,'rooms',b.tid),r=>{if(!r.exists())return;const fresh=!rooms[b.tid];rooms[b.tid]=r.data();
   if(fresh&&!T[b.tid]?.done){say('🔔 Room ID/Password aa gaya!');}render()},e=>console.warn(e))});stats();redraw();render()});
 watch(query(collection(db,'chat'),orderBy('at','desc'),limit(50)),s=>{chat=s.docs.map(d=>d.data()).reverse();if(page==='team'){render();scrollTo(0,document.body.scrollHeight)}})});
