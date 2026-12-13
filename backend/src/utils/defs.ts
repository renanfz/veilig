
export function validDate(date: string) {
     // 1. Verifica se tem exatamente o formato AAAA-MM-DD
     if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return false;
     }

     // 2. Separa ano, mÃªs e dia
     const [ano, mes, dia] = date.split('-').map(Number);

     // 3. Cria a data (no JS, os meses vÃ£o de 0 a 11, por isso mes - 1)
     const data = new Date(ano, mes - 1, dia);

     // Confere se o JS nÃ£o "ajustou" a data (ex: 30/02 virando 02/03)
     const dataValida =
          data.getFullYear() === ano &&
          data.getMonth() === mes - 1 &&
          data.getDate() === dia;

     if (!dataValida) {
          return false;
     }

     const hoje = new Date();
     hoje.setHours(0, 0, 0, 0);

     return data >= hoje;
}

// Antecedência mínima (em dias) para agendar. 1 = a partir de amanhã.
export const MIN_LEAD_DAYS = 1;

// "Hoje" no fuso de Brasília, como texto AAAA-MM-DD (independe do fuso do servidor).
export function todayInSaoPaulo(now: Date = new Date()): string {
     return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
}

// Menor data agendável (AAAA-MM-DD) = hoje + MIN_LEAD_DAYS, por aritmética em UTC puro.
export function minBookableDate(now: Date = new Date()): string {
     const [y, m, d] = todayInSaoPaulo(now).split('-').map(Number);
     return new Date(Date.UTC(y, m - 1, d + MIN_LEAD_DAYS)).toISOString().slice(0, 10);
}
