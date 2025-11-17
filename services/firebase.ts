import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Sua configuração do Firebase.
// Em um projeto de produção real, use variáveis de ambiente para proteger suas chaves.
const firebaseConfig = {
  apiKey: "AIzaSyCxw909DfRWdzJDcystArScoUWagx7obfo",
  authDomain: "atelie-carol-pereira.firebaseapp.com",
  projectId: "atelie-carol-pereira",
  storageBucket: "atelie-carol-pereira.appspot.com",
  messagingSenderId: "200136140948",
  appId: "1:200136140948:web:19b9550adfab5287792c81",
  measurementId: "G-PKBKRB4R6Y"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta os serviços do Firebase
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();