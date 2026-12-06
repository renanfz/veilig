const KEY = "veilig:sessionId";
let fallbackId: string | null = null; // plano B se o localStorage falhar

export function getSessionId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Storage bloqueado: mantém o ID só em memória, para o app não quebrar
    fallbackId ??= crypto.randomUUID();
    return fallbackId;
  }
}