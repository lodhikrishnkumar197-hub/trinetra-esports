import{initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getAuth}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{getFirestore}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyBe52Ea7mFVEXzlZjwggGqtq9VrFW8-9Ao",authDomain:"trinetra-esports-d9502.firebaseapp.com",projectId:"trinetra-esports-d9502",storageBucket:"trinetra-esports-d9502.firebasestorage.app",messagingSenderId:"688424586989",appId:"1:688424586989:web:7c34d5effd82d9ee3a06e4"});
export const auth=getAuth(app);
export const db=getFirestore(app);
