// ============================================================================
// Tia Gabi Odontopediatra — Painel Admin — Financeiro
// ============================================================================

import { authReady } from './auth-guard.js';
import { db } from './firebase-config.js';
import {
  collection,
  doc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
} from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js';

authReady.then(() => {
  initFinanceiro();
});

let atendimentosCache = [];

function initFinanceiro() {
  definirPeriodoPadrao();

  const atendimentosQuery = query(collection(db, 'atendimentos'), orderBy('data', 'desc'));
  onSnapshot(atendimentosQuery, (snapshot) => {
    atendimentosCache = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    aplicarFiltros();
  });

  document.getElementById('filtroInicio').addEventListener('change', aplicarFiltros);
  document.getElementById('filtroFim').addEventListener('change', aplicarFiltros);
}

function definirPeriodoPadrao() {
  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().slice(0, 10);
  const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().slice(0, 10);
  document.getElementById('filtroInicio').value = inicioMes;
  document.getElementById('filtroFim').value = fimMes;
}

function aplicarFiltros() {
  const inicio = document.getElementById('filtroInicio').value;
  const fim = document.getElementById('filtroFim').value;

  const filtrados = atendimentosCache.filter((a) => {
    if (!a.data) return false;
    if (inicio && a.data < inicio) return false;
    if (fim && a.data > fim) return false;
    return true;
  });

  renderResumo(filtrados);
  renderTabela(filtrados);
  renderPorProcedimento(filtrados);
}

function renderResumo(atendimentos) {
  const total = atendimentos.reduce((soma, a) => soma + (a.valor || 0), 0);
  const pago = atendimentos
    .filter((a) => a.statusPagamento === 'Pago')
    .reduce((soma, a) => soma + (a.valor || 0), 0);
  const pendente = total - pago;

  document.getElementById('resumoTotal').textContent = formatarMoeda(total);
  document.getElementById('resumoPago').textContent = formatarMoeda(pago);
  document.getElementById('resumoPendente').textContent = formatarMoeda(pendente);
}

function renderTabela(atendimentos) {
  const tbody = document.getElementById('financeiroTabela');

  if (atendimentos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhum atendimento no período.</td></tr>';
    return;
  }

  tbody.innerHTML = atendimentos.map((a) => `
    <tr>
      <td>${a.data ?? ''}</td>
      <td>${a.pacienteNome ?? ''}</td>
      <td>${a.procedimento ?? ''}</td>
      <td>${formatarMoeda(a.valor || 0)}</td>
      <td>${a.formaPagamento ?? ''}</td>
      <td>
        <select class="pagamento-select" data-id="${a.id}">
          <option value="Pendente" ${a.statusPagamento === 'Pendente' ? 'selected' : ''}>Pendente</option>
          <option value="Pago" ${a.statusPagamento === 'Pago' ? 'selected' : ''}>Pago</option>
        </select>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.pagamento-select').forEach((select) => {
    select.addEventListener('change', async (event) => {
      await updateDoc(doc(db, 'atendimentos', select.dataset.id), { statusPagamento: event.target.value });
    });
  });
}

function renderPorProcedimento(atendimentos) {
  const wrap = document.getElementById('porProcedimento');
  const grupos = {};

  atendimentos.forEach((a) => {
    const chave = a.procedimento || 'Sem procedimento';
    grupos[chave] = (grupos[chave] || 0) + (a.valor || 0);
  });

  const entradas = Object.entries(grupos).sort((a, b) => b[1] - a[1]);

  if (entradas.length === 0) {
    wrap.innerHTML = '<p class="empty-state">Sem dados no período.</p>';
    return;
  }

  wrap.innerHTML = entradas.map(([procedimento, valor]) => `
    <div class="procedimento-item">
      <span>${procedimento}</span>
      <strong>${formatarMoeda(valor)}</strong>
    </div>
  `).join('');
}

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
