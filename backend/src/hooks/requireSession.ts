import type { FastifyRequest, FastifyReply } from "fastify";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function requireSession(request: FastifyRequest, reply: FastifyReply) {
  if (request.method === "OPTIONS") return;   // pergunta prévia do navegador
  if (request.url === "/health") return;      // rota sem sessão (ajuste ao seu caso)
  if (request.method === "GET" && request.url.split("?")[0] === "/motos") return;

  const id = request.headers["x-session-id"];
  if (typeof id !== "string" || !UUID_REGEX.test(id)) {
    return reply.code(400).send({ error: "Sessão inválida ou ausente." });
  }
  request.sessionId = id;
}