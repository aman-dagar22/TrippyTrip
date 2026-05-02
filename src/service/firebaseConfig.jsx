// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getFirestore} from "firebase/firestore"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAeWcP-XSllVE4R3z946t3m6Tc2hqKaYhY",
  authDomain: "dream-trip-planner-521d8.firebaseapp.com",
  projectId: "dream-trip-planner-521d8",
  storageBucket: "dream-trip-planner-521d8.firebasestorage.app",
  messagingSenderId: "399797062626",
  appId: "1:399797062626:web:5d5c0130ef5dc978ae07bb",
  measurementId: "G-31QLB0KLMH"
};


// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db=getFirestore(app)
// const analytics = getAnalytics(app);