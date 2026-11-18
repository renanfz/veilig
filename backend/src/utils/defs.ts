
export function validDate(date: string) {
     // 1. Verifica se tem exatamente o formato AAAA-MM-DD
     if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return false;
     }

     // 2. Separa ano, mês e dia
     const [ano, mes, dia] = date.split('-').map(Number);

     // 3. Cria a data (no JS, os meses vão de 0 a 11, por isso mes - 1)
     const data = new Date(ano, mes - 1, dia);

     // Confere se o JS não "ajustou" a data (ex: 30/02 virando 02/03)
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