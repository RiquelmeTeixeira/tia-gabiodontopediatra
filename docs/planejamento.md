# Planejamento — Tia Gabi Odontopediatra

## Cliente
- Nome: Tia Gabi Odontopediatra
- CRO: CRO26080
- Região de atendimento: Miguel Calmon, Jacobina e região (BA)
- WhatsApp: 74 99918-8851
- Público: gestantes, bebês, crianças e adolescentes
- Diferenciais citados: odontologia inclusiva, frenectomia

## Os dois sites

1. **Landing page** (`/landing`) — institucional, apresentação do trabalho da
   Dra. Gabi, com botão de contato via WhatsApp. Público: pais/responsáveis
   buscando a clínica.
2. **Painel admin** (`/admin`) — uso interno da Dra. Gabi: agenda com cards
   (tipo kanban) por data, documentos do paciente, tratamento planejado, e
   controle financeiro dos ganhos.

## Decisão pendente: banco de dados

Opções em avaliação — Firebase Firestore (padrão usado no LizBella e no The
Burger) vs. MySQL incluso no plano Hostinger.

| Critério | Firebase Firestore | MySQL (Hostinger) |
|---|---|---|
| Já testado/documentado | Sim (quirks conhecidos) | Não |
| Notificação push (FCM) | Nativo | Precisa de solução própria |
| Node nativo no n8n | Não (REST API) | Sim |
| Acesso remoto do n8n self-hosted | Direto | Precisa liberar IP em Remote MySQL no hPanel |
| Custo | Separado do Hostinger | Já incluso no plano |
| Postgres no Hostinger | — | Só a partir de VPS, não em compartilhado/cloud |

Painel de uso único (só a Dra. Gabi administrando) sem necessidade óbvia de
push/tempo real → segue com **Firebase Firestore** como padrão, por
consistência com os outros projetos, até confirmação em contrário.

## Fotos

Cliente vai enviar fotos reais da clínica. Até lá, `landing/assets/images/`
fica com espaços reservados (placeholders visuais) na galeria — nenhuma foto
de terceiros foi usada no site.
