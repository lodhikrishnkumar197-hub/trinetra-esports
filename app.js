import{auth,db}from"./firebase.js";
import{GoogleAuthProvider,signInWithPopup,createUserWithEmailAndPassword,signInWithEmailAndPassword,onAuthStateChanged,signOut}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{doc,getDoc,setDoc,updateDoc,serverTimestamp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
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
onAuthStateChanged(auth,async u=>{$('login').hidden=!!u;$('prof').hidden=!u;$('adm').hidden=true;say('');if(!u)return;
try{const ref=doc(db,'users',u.uid);let s=await getDoc(ref);
if(!s.exists()){const mob=(u.email||'').endsWith('@mobile.trinetra.app');await setDoc(ref,{name:u.displayName||'',phone:mob?u.email.split('@')[0]:'',email:mob?'':u.email,method:mob?'mobile':'google',blocked:false,ts:serverTimestamp()});s=await getDoc(ref)}
const d=s.data();$('name').value=d.name||'';$('ign').value=d.ign||'';$('ff').value=d.ffuid||'';$('uid').textContent=u.uid;$('hello').textContent=d.blocked?'Aapka account block hai':'Login ho gaya ✔';
$('adm').hidden=!(await getDoc(doc(db,'admins',u.uid))).exists()}catch(e){fail(e)}});
