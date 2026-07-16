// ============================================================================
// Tia Gabi Odontopediatra — Painel Admin — Config do Firebase
// ============================================================================
// Essas chaves são públicas por natureza (identificam o app, não autenticam
// nada sozinhas) — a segurança de verdade fica nas regras do Firestore, não
// em esconder esse objeto. O que NUNCA pode ir pro repo é a service account
// key (Admin SDK), usada só pelo n8n para acessar o Firestore via REST API.

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBMtn-zJIE6RmwxT4VMDTVrrg-zPMR8Aa4',
  authDomain: 'tia-gabi-odontopediatria.firebaseapp.com',
  projectId: 'tia-gabi-odontopediatria',
  storageBucket: 'tia-gabi-odontopediatria.firebasestorage.app',
  messagingSenderId: '510188553265',
  appId: '1:510188553265:web:af1baf59e44f3044624110',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
