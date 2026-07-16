# Tia Gabi Odontopediatra

Site institucional + sistema de gestão (agenda, prontuário, financeiro) para a
clínica odontopediátrica da Dra. Gabi — atendimento em Miguel Calmon, Jacobina
e região (BA). CRO26080.

## Estrutura do projeto

```
tia-gabi-odontopediatria/
├── landing/            → site público (apresentação + contato)
│   ├── index.html
│   ├── css/style.css
│   ├── js/main.js
│   └── assets/images/  → fotos da clínica (aguardando material da cliente)
├── admin/               → painel interno (agenda, prontuários, financeiro)
├── n8n-workflows/       → workflows exportados (.json) do n8n self-hosted
└── docs/                → decisões de arquitetura, anotações de projeto
```

## Status atual

- [x] Landing page — estrutura e conteúdo inicial
- [ ] Fotos reais da clínica (aguardando envio da cliente)
- [ ] Painel admin (agenda + kanban + prontuário + financeiro) — arquitetura em docs/planejamento.md
- [ ] Definição final do banco de dados (ver docs/planejamento.md)
- [ ] Deploy (Hostinger)

## Stack

- Frontend: HTML/CSS/JS vanilla (sem framework, sem build step)
- Backend: n8n self-hosted (webhooks.tedyleads.com.br)
- Banco de dados: a definir — ver docs/planejamento.md
- Hospedagem: Hostinger
