// ============================================================================
// Tia Gabi Odontopediatra — Painel Admin — Login
// ============================================================================

import { app } from './firebase-config.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
} from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js';

const auth = getAuth(app);

// Se já tem sessão válida, pula direto pra agenda em vez de mostrar o login.
onAuthStateChanged(auth, (user) => {
  if (user) window.location.href = 'agenda.html';
});

const form = document.getElementById('loginForm');
const errorMsg = document.getElementById('loginError');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorMsg.hidden = true;

  const email = form.email.value.trim();
  const senha = form.senha.value;

  try {
    await signInWithEmailAndPassword(auth, email, senha);
    window.location.href = 'agenda.html';
  } catch (err) {
    errorMsg.textContent = 'E-mail ou senha incorretos.';
    errorMsg.hidden = false;
  }
});
