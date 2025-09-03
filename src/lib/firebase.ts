// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "quiztime-haah8",
  "appId": "1:593308600453:web:236b431328438ee05941ec",
  "storageBucket": "quiztime-haah8.firebasestorage.app",
  "apiKey": "AIzaSyDCCBpDeo5oofKJZnKK6UdRDAC1ux2ilng",
  "authDomain": "quiztime-haah8.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "593308600453"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export { app };
