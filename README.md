# Veilig

API de agendamento de revisões para concessionárias de moto, focada em um problema:
**duas pessoas tentando reservar o mesmo horário ao mesmo tempo, e só uma consegue.**

Inspirado no agendamento online da Rota Bajaj. As motos usadas como exemplo são da Bajaj,
mas o sistema é genérico e atende múltiplas concessionárias.

**[Ver o projeto no ar](https://veilig-1.onrender.com)**
A API usa o plano gratuito do Render, então a primeira requisição pode demorar um pouco.

## Telas

<p align="center">
  <img src="docs/images/formulario.png" width="250" alt="Formulário de agendamento">
  <img src="docs/images/calendario.png" width="250" alt="Calendário com horários">
  <img src="docs/images/reservas.png" width="250" alt="Minhas reservas">
</p>

## O problema

Verificar "o horário está livre?" no código e depois inserir não basta: duas requisições
simultâneas passam na verificação e ambas inserem. O Veilig resolve isso no banco:

- Índice único **parcial** em `(sessionId, dealershipId, date, hour)`, válido só para reservas `ATIVO`
- Cancelar mantém a linha com status `CANCELADO`, então o horário volta a ficar livre
  e o histórico é preservado
- A API só captura a violação da constraint e responde `409 Conflict`

<img src="docs/images/conflito2.png" width="53%" alt="Duas abas tentando o mesmo horário: uma confirma e a outra recebe o erro">

*Duas abas na mesma sessão tentando o mesmo horário: só a primeira consegue.*

## Isolamento por sessão

Não há login. Cada visitante recebe um `sessionId` (UUID gerado no front e guardado no
`localStorage`), enviado em um header a cada requisição. Assim, quem testa o projeto vê só
os próprios agendamentos, sem cadastro e sem cruzar dados com outros testes.

- O conflito (409) é checado dentro de cada sessão, porque o `sessionId` faz parte do índice único.
- Esse isolamento existe só para a demonstração. Num sistema real, o `sessionId` não faria parte do índice.
- As reservas são apagadas automaticamente após 24h (por `createdAt`).
- A implementação do `sessionId` foi feita com IA; eu testei o isolamento e o conflito.

## Stack

React · Node.js · Fastify · PostgreSQL · Prisma 8

## Funcionalidades

- [x] Criar agendamento (valida data `AAAA-MM-DD`, hora de 8 a 17 e data não passada)
- [x] Listar agendamentos
- [x] Listar horários disponíveis por concessionária e data
- [x] Alterar status (`PATCH`)
- [x] Isolamento por sessão e limpeza automática após 24h
- [x] Telas: formulário, calendário e minhas reservas
- [x] Teste de concorrência: 10 requisições simultâneas ao mesmo horário, 1 sucesso e 9 × `409`

## Decisões

- Slots fixos de 1 hora (08h às 17h), com `hour` inteiro separado de `date`
- Data tratada como texto `AAAA-MM-DD`, nunca `new Date()`, para evitar bug de fuso
- Dados do cliente (nome, telefone, placa) ficam no próprio agendamento, sem tabela de cliente
- Sem login: isolamento por `sessionId` anônimo, para o recrutador testar sem cadastro
- Fora do escopo: login, serviços complementares e painel da concessionária



## Rodando localmente

Clone o repositório e crie o arquivo `backend/.env`:

```env
DATABASE_URL="postgresql://USUARIO:SENHA@HOST:5432/BANCO"
PORT=3333
```

```bash
# API
cd backend
npm install
npx prisma db migrate
npm run dev
```

A migração cria só as tabelas. Em um banco novo, cadastre as concessionárias e as motos antes de agendar (por exemplo, pelo TablePlus ou DBeaver).

Crie também o arquivo `frontend/.env`, com a URL da API:

```env
VITE_API_URL="http://localhost:3333"
```

```bash
# Front (em outro terminal, a partir da raiz)
cd frontend
npm install
npm run dev
```


## Teste de concorrência

Com a API rodando:

```bash
node --env-file=backend/.env backend/scripts/concurrency-test.js
```

Resultado esperado: 1 sucesso e 9 respostas `409 Conflict`.

## Rotas

| Método | Rota                                      | Descrição                                               |
|--------|-------------------------------------------|---------------------------------------------------------|
| POST   | `/agenda`                                 | Cria agendamento (409 se o horário já estiver ocupado)  |
| GET    | `/bookings`                               | Lista todos os agendamentos da sessão                   |    
| GET    | `/motos`                                  | Carrega a lista de motos disponiveis                    |
| PATCH  | `/agendamentos/:id`                       | Altera o status da reserva                              |
| GET    | `/dealerships/:dealershipId/availability` | Lista horários disponíveis pelo ID da concessionária    |
