// ============================================================================
// Tia Gabi Odontopediatra — Painel Admin — Guarda de autenticação
// ============================================================================
// Importado por toda página protegida (agenda, pacientes, financeiro):
// redireciona pro login se não houver sessão, e liga o botão de logout.

import { app } from './firebase-config.js';
import {
  getAuth,
  onAuthStateChanged,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js';

const auth = getAuth(app);

// Resolve com o usuário autenticado; se não houver sessão, redireciona antes
// de resolver — páginas que aguardam essa promise nunca rodam deslogadas.
export const authReady = new Promise((resolve) => {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.href = 'index.html';
      return;
    }
    resolve(user);
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => signOut(auth));
  }

  const currentPage = document.body.dataset.page;
  document.querySelectorAll('.sidebar-nav a').forEach((link) => {
    if (link.dataset.page === currentPage) link.classList.add('is-active');
  });
});
