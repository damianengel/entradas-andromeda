import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDEj8ilh8QISNoDjxBcfeOw_Se5zhvKlPM",
  authDomain: "andromeda-entradas.firebaseapp.com",
  projectId: "andromeda-entradas",
  storageBucket: "andromeda-entradas.firebasestorage.app",
  messagingSenderId: "102240355364",
  appId: "1:102240355364:web:f9d1b2a807a98bd34744b1"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

