// ============================================================================
// Tia Gabi Odontopediatra — Painel Admin — Pacientes (lista + ficha)
// ============================================================================

import { authReady } from './auth-guard.js';
import { db } from './firebase-config.js';
import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
} from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js';

authReady.then(() => {
  initLista();
  initNovoPacienteForm();
  initFicha();
});

let pacientesCache = [];

// ---- Lista -----------------------------------------------------------------

function initLista() {
  const lista = document.getElementById('pacientesLista');
  const busca = document.getElementById('pacientesBusca');

  const pacientesQuery = query(collection(db, 'pacientes'), orderBy('nome'));
  onSnapshot(pacientesQuery, (snapshot) => {
    pacientesCache = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderLista(lista, filtrar(pacientesCache, busca.value));
  });

  busca.addEventListener('input', () => {
    renderLista(lista, filtrar(pacientesCache, busca.value));
  });
}

function filtrar(pacientes, termo) {
  const t = termo.trim().toLowerCase();
  if (!t) return pacientes;
  return pacientes.filter((p) => p.nome.toLowerCase().includes(t));
}

function renderLista(lista, pacientes) {
  lista.innerHTML = '';

  if (pacientes.length === 0) {
    lista.innerHTML = '<p class="empty-state">Nenhum paciente encontrado.</p>';
    return;
  }

  pacientes.forEach((paciente) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'paciente-item';
    item.innerHTML = `
      <span class="paciente-item-nome">${paciente.nome}</span>
      ${paciente.responsavel ? `<span class="paciente-item-sub">Resp.: ${paciente.responsavel}</span>` : ''}
    `;
    item.addEventListener('click', () => abrirFicha(paciente.id));
    lista.appendChild(item);
  });
}

function initNovoPacienteForm() {
  const dialog = document.getElementById('novoPacienteDialog');
  const openBtn = document.getElementById('novoPacienteBtn');
  const form = document.getElementById('novoPacienteForm');

  openBtn.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.dialog-cancel').addEventListener('click', () => {
    form.reset();
    dialog.close();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    await addDoc(collection(db, 'pacientes'), {
      nome: form.nome.value.trim(),
      dataNascimento: form.dataNascimento.value,
      responsavel: form.responsavel.value.trim(),
      telefone: form.telefone.value.trim(),
      observacoes: form.observacoes.value.trim(),
      criadoEm: new Date().toISOString(),
    });

    form.reset();
    dialog.close();
  });
}

// ---- Ficha do paciente ------------------------------------------------------

let fichaAtualId = null;
let unsubAtendimentos = null;
let unsubDocumentos = null;

function initFicha() {
  document.getElementById('fichaVoltar').addEventListener('click', fecharFicha);
  document.getElementById('fichaEditarForm').addEventListener('submit', salvarFicha);
  document.getElementById('fichaDocumentoForm').addEventListener('submit', adicionarDocumento);
}

async function abrirFicha(pacienteId) {
  fichaAtualId = pacienteId;

  const pacienteSnap = await getDoc(doc(db, 'pacientes', pacienteId));
  if (!pacienteSnap.exists()) return;
  const paciente = pacienteSnap.data();

  const form = document.getElementById('fichaEditarForm');
  form.nome.value = paciente.nome ?? '';
  form.dataNascimento.value = paciente.dataNascimento ?? '';
  form.responsavel.value = paciente.responsavel ?? '';
  form.telefone.value = paciente.telefone ?? '';
  form.observacoes.value = paciente.observacoes ?? '';

  document.getElementById('pacientesListaView').hidden = true;
  document.getElementById('fichaView').hidden = false;

  carregarHistorico(pacienteId);
  carregarDocumentos(pacienteId);
}

function fecharFicha() {
  fichaAtualId = null;
  if (unsubAtendimentos) unsubAtendimentos();
  if (unsubDocumentos) unsubDocumentos();
  document.getElementById('fichaView').hidden = true;
  document.getElementById('pacientesListaView').hidden = false;
}

async function salvarFicha(event) {
  event.preventDefault();
  const form = event.target;

  await updateDoc(doc(db, 'pacientes', fichaAtualId), {
    nome: form.nome.value.trim(),
    dataNascimento: form.dataNascimento.value,
    responsavel: form.responsavel.value.trim(),
    telefone: form.telefone.value.trim(),
    observacoes: form.observacoes.value.trim(),
  });

  const msg = document.getElementById('fichaSalvoMsg');
  msg.hidden = false;
  setTimeout(() => { msg.hidden = true; }, 2000);
}

function carregarHistorico(pacienteId) {
  const wrap = document.getElementById('fichaHistorico');
  const historicoQuery = query(collection(db, 'atendimentos'), where('pacienteId', '==', pacienteId));

  unsubAtendimentos = onSnapshot(historicoQuery, (snapshot) => {
    const atendimentos = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.data || '').localeCompare(a.data || ''));

    if (atendimentos.length === 0) {
      wrap.innerHTML = '<p class="empty-state">Nenhum atendimento registrado ainda.</p>';
      return;
    }

    wrap.innerHTML = atendimentos.map((a) => `
      <div class="historico-item">
        <p class="historico-data">${a.data ?? ''} ${a.horario ?? ''}</p>
        <p>${a.procedimento ?? ''} — <span class="status-badge">${a.status ?? ''}</span></p>
        ${a.observacoes ? `<p class="historico-obs">${a.observacoes}</p>` : ''}
      </div>
    `).join('');
  });
}

function carregarDocumentos(pacienteId) {
  const wrap = document.getElementById('fichaDocumentos');
  const documentosQuery = query(collection(db, 'pacientes', pacienteId, 'documentos'), orderBy('criadoEm', 'desc'));

  unsubDocumentos = onSnapshot(documentosQuery, (snapshot) => {
    const documentos = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (documentos.length === 0) {
      wrap.innerHTML = '<p class="empty-state">Nenhum documento anexado.</p>';
      return;
    }

    wrap.innerHTML = documentos.map((documento) => `
      <div class="documento-item">
        <a href="${documento.url}" target="_blank" rel="noopener">${documento.nome}</a>
        <button type="button" class="documento-remover" data-id="${documento.id}" aria-label="Remover documento">✕</button>
      </div>
    `).join('');

    wrap.querySelectorAll('.documento-remover').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteDoc(doc(db, 'pacientes', fichaAtualId, 'documentos', btn.dataset.id));
      });
    });
  });
}

async function adicionarDocumento(event) {
  event.preventDefault();
  const form = event.target;
  const nome = form.nome.value.trim();
  const url = form.url.value.trim();
  if (!nome || !url) return;

  await addDoc(collection(db, 'pacientes', fichaAtualId, 'documentos'), {
    nome,
    url,
    criadoEm: new Date().toISOString(),
  });

  form.reset();
}
