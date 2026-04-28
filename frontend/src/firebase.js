import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDTAv8Ox-K0Sd9yuXlE2Eu-Qbm5JHWZVYk",
  authDomain: "student-certificate-blockchain.firebaseapp.com",
  projectId: "student-certificate-blockchain",
  storageBucket: "student-certificate-blockchain.firebasestorage.app",
  messagingSenderId: "686405501471",
  appId: "1:686405501471:web:baa169ddb618ec3eba0b2a",
  measurementId: "G-GP8ZKP62N3"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };