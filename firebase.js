import{initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{getFirestore}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
// Player aur admin ka login alag rahe: ek ka sign out dusre ko log out nahi karega
const appName=/admin/i.test(location.pathname)?"admin":"player";
const app=initializeApp({apiKey:"AIzaSyBe52Ea7mFVEXzlZjwggGqtq9VrFW8-9Ao",authDomain:"trinetra-esports-d9502.firebaseapp.com",projectId:"trinetra-esports-d9502",storageBucket:"trinetra-esports-d9502.firebasestorage.app",messagingSenderId:"688424586989",appId:"1:688424586989:web:7c34d5effd82d9ee3a06e4"},appName);
// Player ka login bana rahega jab tak wo khud Sign out na kare
export const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver});
export const db=getFirestore(app);
