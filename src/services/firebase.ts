import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
/*import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";*/

export const firebaseConfig = {
  apiKey: "AIzaSyA-6i-piBRAaxTJj8gUPyDmNuEnt_FcX18",
  authDomain: "escala-igreja-493f8.firebaseapp.com",
  projectId: "escala-igreja-493f8",
  storageBucket: "escala-igreja-493f8.firebasestorage.app",
  messagingSenderId: "1025517075068",
  appId: "1:1025517075068:web:e61ad0d507e3346e09e7f9",
  measurementId: "G-GRFFN8QFTT"
};

const app = initializeApp(firebaseConfig);

/*initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider("SUA_RECAPTCHA_SITE_KEY"),
  isTokenAutoRefreshEnabled: true,
});*/

export const auth = getAuth(app);
export const db = getFirestore(app);
