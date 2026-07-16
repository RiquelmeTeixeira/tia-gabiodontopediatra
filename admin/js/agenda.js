// ============================================================================
// Tia Gabi Odontopediatra — Painel Admin — Agenda (kanban)
// ============================================================================

import { authReady } from './auth-guard.js';
import { db } from './firebase-config.js';
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
} from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js';

const STATUSES = ['Agendado', 'Confirmado', 'Em atendimento', 'Concluído', 'Cancelado'];

authReady.then(() => {
  initKanban();
  initNovoAtendimentoForm();
});

function initKanban() {
  const board = document.getElementById('kanbanBoard');
  // Só ordena por 'data' no Firestore (evita precisar de índice composto);
  // o desempate por horário é feito aqui no cliente.
  const atendimentosQuery = query(collection(db, 'atendimentos'), orderBy('data'));

  onSnapshot(atendimentosQuery, (snapshot) => {
    const atendimentos = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.data || '').localeCompare(b.data || '') || (a.horario || '').localeCompare(b.horario || ''));
    renderBoard(board, atendimentos);
  });
}

function renderBoard(board, atendimentos) {
  board.innerHTML = '';

  STATUSES.forEach((status) => {
    const items = atendimentos.filter((a) => a.status === status);

    const column = document.createElement('div');
    column.className = 'kanban-column';
    column.dataset.status = status;
    column.innerHTML = `
      <div class="kanban-column-header">
        <h3>${status}</h3>
        <span class="kanban-count">${items.length}</span>
      </div>
      <div class="kanban-cards"></div>
    `;

    const cardsWrap = column.querySelector('.kanban-cards');
    items.forEach((atendimento) => cardsWrap.appendChild(renderCard(atendimento)));

    board.appendChild(column);
  });
}

function renderCard(atendimento) {
  const card = document.createElement('article');
  card.className = 'kanban-card';
  card.dataset.status = atendimento.status;

  card.innerHTML = `
    <p class="card-paciente">${atendimento.pacienteNome ?? '—'}</p>
    <p class="card-info">${formatarData(atendimento.data)} &middot; ${atendimento.horario ?? ''}</p>
    <p class="card-info">${atendimento.procedimento ?? ''}</p>
    ${atendimento.responsavel ? `<p class="card-info card-responsavel">Resp.: ${atendimento.responsavel}</p>` : ''}
    <div class="card-actions">
      <select class="card-status-select" aria-label="Mudar status">
        ${STATUSES.map((s) => `<option value="${s}" ${s === atendimento.status ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
      <button type="button" class="card-delete" aria-label="Excluir atendimento">✕</button>
    </div>
  `;

  card.querySelector('.card-status-select').addEventListener('change', async (event) => {
    await updateDoc(doc(db, 'atendimentos', atendimento.id), { status: event.target.value });
  });

  card.querySelector('.card-delete').addEventListener('click', async () => {
    if (confirm(`Excluir o atendimento de ${atendimento.pacienteNome}?`)) {
      await deleteDoc(doc(db, 'atendimentos', atendimento.id));
    }
  });

  return card;
}

function formatarData(dataISO) {
  if (!dataISO) return '';
  const [, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}`;
}

async function initNovoAtendimentoForm() {
  const dialog = document.getElementById('novoAtendimentoDialog');
  const openBtn = document.getElementById('novoAtendimentoBtn');
  const form = document.getElementById('novoAtendimentoForm');
  const pacienteSelect = document.getElementById('atendimentoPaciente');

  await preencherPacientes(pacienteSelect);

  openBtn.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.dialog-cancel').addEventListener('click', () => {
    form.reset();
    dialog.close();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const pacienteOption = pacienteSelect.selectedOptions[0];

    await addDoc(collection(db, 'atendimentos'), {
      pacienteId: pacienteSelect.value,
      pacienteNome: pacienteOption?.textContent ?? '',
      responsavel: pacienteOption?.dataset.responsavel || '',
      data: form.data.value,
      horario: form.horario.value,
      procedimento: form.procedimento.value.trim(),
      status: 'Agendado',
      valor: Number(form.valor.value) || 0,
      formaPagamento: form.formaPagamento.value,
      statusPagamento: 'Pendente',
      observacoes: form.observacoes.value.trim(),
      criadoEm: new Date().toISOString(),
    });

    form.reset();
    dialog.close();
  });
}

async function preencherPacientes(select) {
  const snapshot = await getDocs(collection(db, 'pacientes'));
  select.innerHTML = '<option value="" disabled selected>Selecione…</option>';

  snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .forEach((paciente) => {
      const option = document.createElement('option');
      option.value = paciente.id;
      option.textContent = paciente.nome;
      option.dataset.responsavel = paciente.responsavel || '';
      select.appendChild(option);
    });
}
