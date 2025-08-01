// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCJO50ZMoIPFIkwViy3MHoANY3J2SPIjtw",
  authDomain: "codenames-multiplayer.firebaseapp.com",
  projectId: "codenames-multiplayer",
  storageBucket: "codenames-multiplayer.firebasestorage.app",
  messagingSenderId: "731617183150",
  appId: "1:731617183150:web:2ff226b4839b683d3f343f",
  measurementId: "G-TD7E6KXJRK",
};

export const app = initializeApp(firebaseConfig);

export const analytics = getAnalytics(app);

export const db = getFirestore(app);

export const auth = getAuth(app);

export default app;
