import{auth,db}from"./firebase.js";
import{onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{doc,getDoc,setDoc,updateDoc,addDoc,collection,query,where,orderBy,limit,onSnapshot,serverTimestamp,writeBatch,increment}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
// QR / UPI ID purane admin panel wale database (686b9) se aata hai
import{initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getFirestore}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const paydb=getFirestore(initializeApp({apiKey:"AIzaSyCskKKU5SmDx9Spyk7HiMec3xTk79Ytg1A",authDomain:"trinetra-esports-686b9.firebaseapp.com",projectId:"trinetra-esports-686b9",appId:"1:348018667542:web:c94a0321c1171960728537"},'paycfg'));
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const say=m=>window.soon(m),img=s=>/^data:image\//.test(s||'')?s:'';
const ref=new URLSearchParams(location.search).get('ref');
try{if(ref)localStorage.setItem('tnref',ref)}catch{}
let me,W={bal:0,bonus:0},mine={},rooms={},T={},pay={},banner={},chat=[],page='',period=0,subs=[],roomSubs={};

export async function creditRef(uid){let by;try{by=localStorage.getItem('tnref')}catch{}if(!by||by===uid)return;
 const n=1+Math.floor(Math.random()*3),b=writeBatch(db);
 b.set(doc(db,'referrals',uid),{by,amt:n,at:serverTimestamp()});b.update(doc(db,'wallets',by),{bonus:increment(n),lastRef:uid});
 try{await b.commit();localStorage.removeItem('tnref')}catch(e){console.warn(e)}}

const day=ms=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
const todayBooking=()=>Object.values(mine).find(b=>b.at&&day(b.at.toMillis())===day(Date.now()));
const claimed=()=>W.lastClaim&&day(W.lastClaim.toMillis())===day(Date.now());

const DEMO=[['Demo_Rahul',[250,900,3200,8400]],['Demo_Aman',[400,750,2600,9100]],['Demo_Vikas',[120,1100,2900,7000]],['Demo_Sumit',[80,500,1800,5200]]];
const V={
 banner:()=>[banner.title||'Trinetra Esports',`${img(banner.img)?`<img class="full" src="${banner.img}" alt="">`:''}<p class="card pre">${esc(banner.details||'Event ki details jald aayengi.')}</p>`],
 cash:()=>['Add cash',`<p class="card">Wallet: <b>₹${W.bal}</b> · Bonus: <b>₹${W.bonus}</b></p>${pay.upi||pay.qr?`<div class="card ctr">${img(pay.qr)?`<img class="qr" src="${pay.qr}" alt="Payment QR">`:''}<p>UPI ID: <b>${esc(pay.upi)}</b></p></div><input id="amt" type="number" inputmode="numeric" min="10" placeholder="Amount (kam se kam ₹10)"><button class="pill" data-a="upi">UPI app se pay karein</button><input id="utr" inputmode="numeric" maxlength="12" placeholder="Payment ke baad 12 ank ka UTR number"><button class="gold big" data-a="pay">Request bhejein</button><p class="hint">Admin payment check karke wallet me paise jodega.</p>`:'<p class="card">Admin ne abhi QR / UPI ID nahi dala.</p>'}`],
 refer:()=>{const l=location.origin+location.pathname+'?ref='+me.uid;return['Refer & earn',`<p class="card">Dost aapke link se naya account banaye to aapko ₹1–3 bonus milega.</p><p class="card brk">${esc(l)}</p><button class="gold big" data-a="share">Link bhejein</button>`]},
 daily:()=>['Daily reward',`<p class="card">Jis din aap match book karein, us din ₹1 claim kar sakte hain.</p><p class="card">${claimed()?'Aaj ka reward mil gaya ✔':todayBooking()?'Aaj ki booking mil gayi ✔':'Aaj abhi booking nahi hai'}</p>${!claimed()&&todayBooking()?'<button class="gold big" data-a="claim">₹1 Claim karein</button>':''}`],
 room:()=>['Room ID / Password',Object.keys(mine).map(id=>{const t=T[id]||{},r=rooms[id];if(t.done)return'';return`<article class="match"><h3>${esc(t.title||'Match')}</h3><p>📅 ${t.at?new Date(t.at).toLocaleString('en-IN'):''}</p>${r?`<p class="card">ID: <b>${esc(r.rid)}</b> <button class="pill" data-a="copy" data-v="${esc(r.rid)}">Copy</button><br><br>Password: <b>${esc(r.pass)}</b> <button class="pill" data-a="copy" data-v="${esc(r.pass)}">Copy</button></p>`:'<p class="card">ID/Password match se 5–10 minute pehle yahan aayega.</p>'}</article>`}).join('')||'<p class="card">Pehle koi match book karein.</p>'],
 team:()=>['Team Finder',`<div id="msgs">${chat.map(m=>`<div class="bub${m.uid===me.uid?' mine':''}"><b>${esc(m.name)}</b><p>${esc(m.text)}</p></div>`).join('')||'<p class="card">Pehla message aap bhejein.</p>'}</div><div class="send"><input id="ct" maxlength="300" placeholder="Message likhein"><button class="gold" data-a="send">Bhejein</button></div>`],
 ranks:()=>['Ranks',`<p class="hint">DEMO data: ye asli players ya asli kamai nahi hai.</p><div class="tabs">${['Today','1 Week','1 Month','All time'].map((x,i)=>`<button class="${i===period?'gold':''}" data-a="period" data-v="${i}">${x}</button>`).join('')}</div>${[...DEMO].sort((a,b)=>b[1][period]-a[1][period]).map(([n,v],i)=>`<p class="card wide"><span><b>#${i+1}</b> ${n}</span><b>₹${v[period]}</b></p>`).join('')}`]
};
function render(){if(!page||!me)return;const keep={};['amt','utr','ct'].forEach(i=>$(i)&&(keep[i]=$(i).value));const focus=document.activeElement?.id;
 const[t,h]=V[page]();$('page').innerHTML=`<button class="pill" onclick="goHome()">← Back</button><h2 style="margin-top:14px">${esc(t)}</h2>${h}`;
 for(const i in keep)if($(i))$(i).value=keep[i];if(focus&&$(focus))$(focus).focus()}
window.openPage=(p,nav)=>{if(!me)return;page=p;['home','list','prof'].forEach(i=>$(i).hidden=true);$('page').hidden=false;render();
 document.querySelectorAll('#nav button').forEach((b,i)=>b.classList.toggle('on',i===nav));scrollTo(0,p==='team'?document.body.scrollHeight:0)};
window.closePage=()=>{page='';$('page').hidden=true};

const stats=()=>{const ids=Object.keys(mine),done=ids.filter(i=>T[i]?.done).length;$('s1').textContent=ids.length;$('s2').textContent=ids.length-done;$('s3').textContent=done};
const money=()=>{$('wal').textContent='₹'+(W.bal+W.bonus)+' ＋';$('s4').textContent=W.bal+W.bonus};
const redraw=()=>{if(!$('list').hidden)window.draw()};

async function act(a,el){
 if(a==='period'){period=+el.dataset.v;return render()}
 if(a==='copy'){await navigator.clipboard.writeText(el.dataset.v);return say('Copy ho gaya')}
 if(a==='upi'||a==='pay'){const amt=Number($('amt').value);if(!Number.isInteger(amt)||amt<10)return say('Kam se kam ₹10 daalein');
  if(a==='upi')return location.href=`upi://pay?pa=${encodeURIComponent(pay.upi)}&pn=Trinetra%20Esports&am=${amt}&cu=INR`;
  const utr=$('utr').value.trim();if(!/^\d{12}$/.test(utr))return say('12 ank ka sahi UTR daalein');
  await setDoc(doc(db,'payments',utr),{uid:me.uid,amt,status:'pending',at:serverTimestamp()});$('amt').value=$('utr').value='';return say('Request chali gayi ✔')}
 if(a==='share'){const url=location.origin+location.pathname+'?ref='+me.uid;if(navigator.share)return navigator.share({title:'Trinetra Esports',url}).catch(()=>{});await navigator.clipboard.writeText(url);return say('Link copy ho gaya')}
 if(a==='claim'){const b=todayBooking();await updateDoc(doc(db,'wallets',me.uid),{bonus:increment(1),lastClaim:serverTimestamp(),claimTid:b.tid});return say('₹1 mil gaya ✔')}
 if(a==='send'){const text=$('ct').value.trim();if(!text)return;$('ct').value='';
  await addDoc(collection(db,'chat'),{uid:me.uid,name:$('pname').textContent.slice(0,40),text,at:serverTimestamp()})}
 if(a==='join'){const id=el.dataset.v,b=writeBatch(db);el.disabled=true;
  b.set(doc(db,'bookings',id+'_'+me.uid),{tid:id,uid:me.uid,at:serverTimestamp()});b.set(doc(db,'counters',id),{n:increment(1)},{merge:true});
  try{await b.commit();say('Slot book ho gaya ✔')}catch(e){el.disabled=false;say('Book nahi hua: slot full ho sakte hain')}}
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el)act(el.dataset.a,el).catch(x=>say('Nahi hua: '+(x.code||x.message)))});

const nav=document.querySelectorAll('#nav button');
nav[1].onclick=()=>openPage('room',1);nav[2].onclick=()=>openPage('team',2);nav[3].onclick=()=>openPage('ranks',3);
document.querySelector('header [aria-label="Notifications"]').onclick=()=>openPage('room',1);
$('wal').onclick=()=>openPage('cash');
document.querySelectorAll('#pro button').forEach((b,i)=>b.onclick=()=>openPage(['cash','refer','daily'][i]));
const hero=document.querySelector('.hero');hero.onclick=()=>openPage('banner');hero.querySelector('button').onclick=null;

const watch=(r,f)=>subs.push(onSnapshot(r,f,e=>console.warn(e)));
onAuthStateChanged(auth,async u=>{subs.forEach(s=>s());Object.values(roomSubs).forEach(s=>s());subs=[];roomSubs={};me=u;mine={};rooms={};window.booked=new Set;W={bal:0,bonus:0};chat=[];closePage();if(!u)return;
 const w=doc(db,'wallets',u.uid);try{if(!(await getDoc(w)).exists())await setDoc(w,{bal:0,bonus:0})}catch(e){console.warn(e)}
 watch(w,s=>{if(s.exists())W=s.data({serverTimestamps:'estimate'});money();render()});
 watch(doc(paydb,'settings','pay'),s=>{pay=s.data()||{};if(page==='cash')render()});
 watch(doc(db,'settings','banner'),s=>{banner=s.data()||{};if(img(banner.img)){hero.style.background=`url(${banner.img}) center/cover`;hero.classList.add('custom')}});
 watch(collection(db,'tournaments'),s=>{T={};s.docs.forEach(d=>T[d.id]=d.data());stats();render()});
 watch(query(collection(db,'bookings'),where('uid','==',u.uid)),s=>{s.docs.forEach(d=>{const b=d.data({serverTimestamps:'estimate'});mine[b.tid]=b;window.booked.add(b.tid);
  if(!roomSubs[b.tid])roomSubs[b.tid]=onSnapshot(doc(db,'rooms',b.tid),r=>{if(!r.exists())return;const fresh=!rooms[b.tid];rooms[b.tid]=r.data();
   if(fresh&&!T[b.tid]?.done){say('🔔 Room ID/Password aa gaya!');}render()},e=>console.warn(e))});stats();redraw();render()});
 watch(query(collection(db,'chat'),orderBy('at','desc'),limit(50)),s=>{chat=s.docs.map(d=>d.data()).reverse();if(page==='team'){render();scrollTo(0,document.body.scrollHeight)}})});
