const SESSION_STORAGE_KEY = "veilig:sessionId";
let memorySessionId: string | null = null;

export function getSessionId(): string {
  try {
    let id = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(SESSION_STORAGE_KEY, id);
    }
    return id;
  } catch {
    memorySessionId ??= crypto.randomUUID();
    return memorySessionId;
  }
}

function isJsonBody(body: BodyInit | null | undefined): boolean {
  if (body == null) {
    return false;
  }
  return (
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams) &&
    !(body instanceof Blob) &&
    !(body instanceof ArrayBuffer) &&
    !ArrayBuffer.isView(body)
  );
}

export function apiFetch(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);

  if (isJsonBody(options.body) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  headers.set("x-session-id", getSessionId());

  return fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    ...options,
    headers,
  });
}