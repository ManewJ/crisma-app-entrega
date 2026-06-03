import { auth, db } from './firebaseConfig';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// CADASTRO de novo usuário
export const registerUser = async (email, password, role, extraData) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Salva o perfil do usuário no Firestore
  await setDoc(doc(db, 'users', user.uid), {
    email: email,
    role: role, // 'crismando' ou 'catequista'
    ...extraData,
    createdAt: new Date().toISOString()
  });

  return user;
};

// LOGIN de usuário existente
export const loginUser = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Busca o perfil salvo no Firestore
  const docSnap = await getDoc(doc(db, 'users', user.uid));
  if (docSnap.exists()) {
    return { user, profile: docSnap.data() };
  } else {
    throw new Error('Perfil do usuário não encontrado.');
  }
};

// LOGOUT
export const logoutUser = async () => {
  await signOut(auth);
};