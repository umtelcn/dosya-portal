// lib/firebaseConfig.js
import { initializeApp, getApps } from "firebase/app";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBdHKDlfLznG59gZdI_ST74-IkCw71w1LE",
    authDomain: "dosya-paylasim-10ff4.firebaseapp.com",
    projectId: "dosya-paylasim-10ff4",
    storageBucket: "dosya-paylasim-10ff4.firebasestorage.app",
    messagingSenderId: "894251079602",
    appId: "1:894251079602:web:f4c2f6c632b6e35a0c76ab",
    measurementId: "G-RVC8N4SP9Z"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const storage = getStorage(app);
const db = getFirestore(app);

export { app, storage, db };