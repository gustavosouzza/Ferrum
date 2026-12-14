/** Cálculos com datas no formato AAAA-MM-DD, sem depender do fuso horário. */

function paraUTC(iso) {
  const [ano, mes, dia] = iso.slice(0, 10).split("-").map(Number);
  return Date.UTC(ano, mes - 1, dia);
}

/** Dias corridos de "inicio" até "fim" (negativo se "fim" vier antes). */
export function diasEntre(inicio, fim) {
  return Math.round((paraUTC(fim) - paraUTC(inicio)) / 86400000);
}

const MES_CURTO = new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" });
const MES_LONGO = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });

/** Os últimos "quantidade" meses até o mês de "hoje", do mais antigo ao atual. */
export function ultimosMeses(hoje, quantidade) {
  const [ano, mes] = hoje.split("-").map(Number);
  return Array.from({ length: quantidade }, (_, i) => {
    const data = new Date(Date.UTC(ano, mes - 1 - (quantidade - 1 - i), 1));
    const chave = `${data.getUTCFullYear()}-${String(data.getUTCMonth() + 1).padStart(2, "0")}`;
    return {
      id: chave,
      chave,
      rotulo: MES_CURTO.format(data).replace(".", ""),
      rotuloLongo: MES_LONGO.format(data)
    };
  });
}

/** "há 3 dias", "hoje", "em 2 dias": prazo relativo para tabelas e indicadores. */
export function prazoRelativo(dias) {
  if (dias === 0) return "hoje";
  const n = Math.abs(dias);
  const texto = `${n} ${n === 1 ? "dia" : "dias"}`;
  return dias > 0 ? `em ${texto}` : `há ${texto}`;
}
