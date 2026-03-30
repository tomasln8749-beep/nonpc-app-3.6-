import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";

export const firebaseConfig = {
  apiKey: "AIzaSyDWmoSho9Pyhh7bC08YYY1qEa5pPjMJKso",
  authDomain: "nonpc3.firebaseapp.com",
  projectId: "nonpc3",
  storageBucket: "nonpc3.firebasestorage.app",
  messagingSenderId: "941839629043",
  appId: "1:941839629043:web:5d9510845d60aecade1586"
};

export const app = initializeApp(firebaseConfig);

export function isFirebaseConfigured() {
  return true;
}
