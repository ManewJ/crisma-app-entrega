import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDULBFHMFBdmWO9DG1acPScmbuotcc4UlY",
  authDomain: "crismaapp-2026.firebaseapp.com",
  projectId: "crismaapp-2026",
  storageBucket: "crismaapp-2026.firebasestorage.app",
  messagingSenderId: "49996169461",
  appId: "1:49996169461:web:e2eb56dbd918f3b26a45bc"
};

// Evita inicializar o app mais de uma vez
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Evita inicializar o auth mais de uma vez
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
} catch (e) {
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);