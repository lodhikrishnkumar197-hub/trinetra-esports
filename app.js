import{auth,db}from"./firebase.js";
import{GoogleAuthProvider,signInWithPopup,createUserWithEmailAndPassword,signInWithEmailAndPassword,onAuthStateChanged,signOut}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{doc,getDoc,setDoc,updateDoc,serverTimestamp,collection,onSnapshot}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const $=id=>document.getElementById(id),say=m=>$('msg').textContent=m,val=id=>$(id).value.trim();
const ERR={'auth/email-already-in-use':'Is number se account hai, Login dabayein','auth/invalid-credential':'Number ya password galat hai','auth/unauthorized-domain':'Firebase me apna GitHub domain jodein','auth/operation-not-allowed':'Firebase me ye login Enable karein'};
const fail=e=>say(ERR[e.code]||'Nahi hua: '+e.code);
function creds(){const m=val('m'),p=$('p').value;if(!/^[6-9]\d{9}$/.test(m))return say('Sahi 10 ank ka number daalein');if(p.length<6)return say('Password 6 se chhota hai');say('');return[m+'@mobile.trinetra.app',p]}
$('gg').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(fail);
$('in').onclick=()=>{const c=creds();if(c)signInWithEmailAndPassword(auth,...c).catch(fail)};
$('up').onclick=()=>{const c=creds();if(c)createUserWithEmailAndPassword(auth,...c).catch(fail)};
$('out').onclick=()=>signOut(auth);
$('save').onclick=async()=>{const name=val('name'),ign=val('ign'),ff=val('ff');if(!name||!ign||!/^\d{6,12}$/.test(ff))return say('Naam, game naam aur sahi UID daalein');
try{await updateDoc(doc(db,'users',auth.currentUser.uid),{name,ign,ffuid:ff});say('Profile save ho gayi ✔')}catch(e){fail(e)}};
onAuthStateChanged(auth,async u=>{$('gate').hidden=!!u;if(!u){$('prof').hidden=true;goHome()}$('adm').hidden=true;say('');if(!u)return;
try{const ref=doc(db,'users',u.uid);let s=await getDoc(ref);
if(!s.exists()){const mob=(u.email||'').endsWith('@mobile.trinetra.app');await setDoc(ref,{name:u.displayName||'',phone:mob?u.email.split('@')[0]:'',email:mob?'':u.email,method:mob?'mobile':'google',blocked:false,ts:serverTimestamp()});s=await getDoc(ref)}
const d=s.data();$('name').value=d.name||'';$('ign').value=d.ign||'';$('ff').value=d.ffuid||'';$('uid').textContent=u.uid;$('hello').textContent=d.blocked?'Aapka account block hai':'Login ho gaya ✔';
$('adm').hidden=!(await getDoc(doc(db,'admins',u.uid))).exists()}catch(e){fail(e)}});

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');let T=[],stop;
const showProfile=()=>{$('home').hidden=true;$('list').hidden=true;$('prof').hidden=false;scrollTo(0,0)};
document.querySelectorAll('#nav button')[4].onclick=showProfile;document.querySelector('header [aria-label="Profile"]').onclick=showProfile;
window.draw=()=>{const br=mode==='br',chips=(a,cur,v)=>`<div class="tabs">${a.map(x=>`<button class="${x===cur?'gold':''}" onclick="${v}='${x}';draw()">${x}</button>`).join('')}</div>`;
const status=t=>t.done?'Closed':t.at<=Date.now()?'Live':'Upcoming',L=T.filter(t=>t.cat===mode&&(!br||t.mode===sub)&&status(t)===st);
$('list').innerHTML=`<button class="pill" onclick="goHome()">← Back</button><h2 style="margin-top:14px">${{br:'Battle Royale',lw:'Lone Wolf',cs:'CS',cu:'Custom'}[mode]}</h2>${br?chips(['Solo','Duo','Squad'],sub,'sub'):''}${chips(['Live','Upcoming','Closed'],st,'st')}`+(L.map(t=>`<article class="match"><h3>${esc(t.title)}</h3><b>📅 ${new Date(t.at).toLocaleString('en-IN')}</b><p>Slots: ${esc(t.slots)}</p></article>`).join('')||'<p style="padding:20px">Abhi koi match nahi hai.</p>')};
onAuthStateChanged(auth,u=>{stop?.();T=[];if(u)stop=onSnapshot(collection(db,'tournaments'),s=>{T=s.docs.map(d=>({id:d.id,...d.data()}));if(!$('list').hidden)window.draw()},fail)});
