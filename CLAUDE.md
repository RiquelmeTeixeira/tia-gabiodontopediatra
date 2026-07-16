# Tia Gabi Odontopediatra — contexto do projeto

Site institucional + painel de gestão para a clínica odontopediátrica da
Dra. Gabi. Atendimento em Miguel Calmon, Jacobina e região (BA). CRO26080.
WhatsApp: (74) 99918-8851.

## Stack (não mudar sem discutir)

- **Frontend:** HTML/CSS/JS vanilla. Sem framework, sem build step, sem
  bundler. Arquivos separados por responsabilidade (`css/`, `js/`),
  comentados por seção.
- **Banco de dados:** Firebase Firestore. Escolhido em vez do MySQL do
  Hostinger porque é uso único (só a Dra. Gabi administrando), sem
  necessidade óbvia de tempo real, e mantém consistência com os outros
  projetos (LizBella, The Burger) — ver `docs/planejamento.md` pro
  raciocínio completo.
- **Backend/automação:** n8n self-hosted em `webhooks.tedyleads.com.br`.
  Workflows exportados (JSON) ficam versionados em `n8n-workflows/`.
- **Hospedagem:** Hostinger.

## Convenções de código

- Código organizado como se fosse uma pessoa escrevendo — nada gerado
  "de qualquer jeito". Comentários explicando o porquê, não o óbvio.
- Nunca commitar credenciais reais (service account key do Firebase,
  tokens de API) — isso fica em variável de ambiente ou fora do repo.
- Mudanças pontuais: aplicar só o que foi pedido, sem alterar outras
  partes do arquivo sem avisar.

## Gotchas conhecidos do Firestore (de outros projetos, valem aqui também)

- A REST API do Firestore exige valores inteiros como string no JSON
  (`"integerValue": "5"`).
- Comparações booleanas em nó IF do n8n precisam de tipo booleano ou
  validação de tipo solta.
- Referência de campo entre nós do n8n: usar `$('NomeDoNó').item.json.campo`
  quando um nó intermediário sobrescreve o output.
- Service account do Firebase precisa ser criado no projeto certo do
  Google Cloud (não em um projeto-sombra com sufixo numérico).

## Estrutura do repositório

```
tia-gabi-odontopediatria/
├── landing/            → site público (pronto)
├── admin/              → painel interno (estrutura pronta, ver status)
├── n8n-workflows/       → workflows exportados
├── firestore.rules      → regras do Firestore (colar manualmente no console)
└── docs/planejamento.md → decisões de arquitetura
```

## Status atual

- [x] Landing page completa (`landing/`)
- [ ] Fotos reais da clínica (aguardando a cliente enviar — não usar foto
      de terceiro nem gerada como substituta definitiva)
- [x] Firebase: projeto criado, Firestore ativado, config colada
- [x] Estrutura do painel admin (login, agenda kanban, ficha do paciente,
      financeiro) — CRUD funcional contra o Firestore.
- [x] `firestore.rules` publicadas no console + Authentication (e-mail/senha)
      ativado com o usuário da Dra. Gabi criado.
- [x] Fluxo completo testado num navegador real (login → agenda) — confirmado
      funcionando pela Tete.
- [ ] Ajuste visual em andamento: paleta rosa/azul clarinho, animações e
      correção de layout cortado na Agenda já aplicados; aguardando
      referências visuais adicionais pra afinar.
- [ ] Documentos do paciente usam link (ex.: Google Drive) em vez de upload
      direto — upload via Firebase Storage exigiria upgrade pro plano Blaze
      (pay-as-you-go), decisão que fica pra depois se for necessário.

## Spec do painel admin (`admin/`)

Uso interno, só a Dra. Gabi. Três áreas:

### 1. Agenda (kanban)
Cards por paciente/consulta, organizados por coluna de status (ex.:
Agendado → Confirmado → Em atendimento → Concluído → Cancelado) e por
data. Cada card mostra: nome do paciente, data/horário, tipo de
procedimento, responsável (quando for criança/bebê).

### 2. Ficha do paciente
Dados do paciente (nome, data de nascimento, responsável, telefone),
documentos anexados (exames, termos), histórico de atendimentos, e o
que está planejado para o próximo atendimento.

### 3. Financeiro
Valor de cada atendimento, forma de pagamento, status (pago/pendente),
com alguma visão consolidada de ganhos (por período, por procedimento).

### Modelo de dados sugerido (Firestore) — ponto de partida, não é definitivo

- `pacientes/{id}`: nome, dataNascimento, responsavel, telefone,
  documentos (array de URLs ou subcoleção), observacoes
- `atendimentos/{id}`: pacienteId, data, horario, status, procedimento,
  valor, formaPagamento, statusPagamento, observacoes

Antes de sair implementando: confirmar esse modelo com a Tete e só
depois escrever as regras do Firestore e o CRUD do admin.
