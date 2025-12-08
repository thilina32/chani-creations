// lib/firebaseClient.js
import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";

// මේවා Firebase Console > Project Settings > General යටතේ SDK setup and configuration එකෙන් ගන්න පුලුවන්
const firebaseConfig = {
    apiKey: "AIzaSyBFj794_pPAHDT4WrlXxgPdLk_NAk7nR30",
    authDomain: "chani-6346b.firebaseapp.com",
    databaseURL: "https://chani-6346b-default-rtdb.firebaseio.com",
    projectId: "chani-6346b",
    storageBucket: "chani-6346b.firebasestorage.app",
    messagingSenderId: "135941402310",
    appId: "1:135941402310:web:ceb8bd7b04c29ae3c271c7",
    measurementId: "G-27YPQT8WX6"
  };

// App එක initialize කරනවා (දැනටමත් init වෙලා නැත්නම් විතරයි)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Database export කරනවා
export const db = getDatabase(app);