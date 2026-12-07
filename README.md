# Veilig

API de agendamento de revisões para concessionárias de moto, focada em um problema:
**duas pessoas tentando reservar o mesmo horário ao mesmo tempo, e só uma consegue.**

Inspirado no agendamento online da Rota Bajaj. As motos usadas como exemplo são da Bajaj,
mas o sistema é genérico e atende múltiplas concessionárias.

## O problema

Verificar "o horário está livre?" no código e depois inserir não basta: duas requisições
simultâneas passam na verificação e ambas inserem. O Veilig resolve isso no banco:

- Índice único **parcial** em `(sessionId, dealershipId, date, hour)` válido só para reservas `ATIVO`
- Cancelar mantém a linha com status `CANCELADO`, então o horário volta a ficar livre
  e o histórico é preservado
- A API só captura a violação da constraint e responde `409 Conflict`

## Isolamento por sessão

Não há login. Cada visitante recebe um `sessionId` (UUID gerado no front e guardado no `localStorage`), enviado em um header a cada requisição. Assim, quem testa o projeto vê só os próprios agendamentos, sem cadastro e sem cruzar dados com outros testes.

- O conflito (409) é checado dentro de cada sessão, porque o `sessionId` faz parte do índice único.
- As reservas são apagadas automaticamente após 24h (por `createdAt`).
- O `sessionId` foi implementado exclusivamente com o uso de IA.

## Stack

Node.js · Fastify · PostgreSQL · Prisma 8 

## Funcionalidades

**Implementado**
- [x] Criar agendamento (valida data `AAAA-MM-DD`, hora de 8 a 17, data não passada)
- [x] Listar agendamentos
- [x] Alterar status `PATCH`, incluindo cancelamento, com até 1 hora de antedência
- [x] Isolamento por sessão (`sessionId`) e limpeza automática após 24h
- [x] Teste de concorrência (10 requisições simultâneas ao mesmo horário: 1 sucesso, 9 × 409)


**Planejado**
- [x] Teste de concorrência (10 requisições simultâneas ao mesmo horário: 1 sucesso, 9 × 409)
- [x] Listar horários disponíveis por concessionária e data
- [x] Telas (formulário, calendário, minhas reservas)

## Decisões

- Slots fixos de 1 hora (08h às 17h), com `hour` inteiro separado de `date`
- Data tratada como texto `AAAA-MM-DD`, nunca `new Date()`, para evitar bug de fuso
- Dados do cliente (nome, telefone, placa) ficam no próprio agendamento, sem tabela de cliente
- Fora do escopo: login, serviços complementares, painel da concessionária
- Sem login: isolamento por `sessionId` anônimo, para o recrutador testar sem cadastro

## Rodando localmente

```bash
# clonar, instalar dependências e configurar DATABASE_URL no .env
npm install
npx prisma db migrate
npm run dev
```

## Rotas

| Método |  Rota                                       |  Descrição                                              |
|--------|---------------------------------------------|---------------------------------------------------------|
| POST   |  `/agenda`                                  |  Cria agendamento (409 se o horário já estiver ocupado) |
| GET    |  `/bookings`                                |  Lista agendamentos                                     |
| PATCH  |  `/agendamentos/:id`                        |  Altera o status                                        |
| GET    |  `/dealerships/:dealershipId/availability'` |  Lista horários disponiveis pelo ID da concessionária   |
