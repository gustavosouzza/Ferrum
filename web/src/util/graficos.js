/** Escalas e números para os gráficos do painel. */

export const SERIES_SITUACAO = [
  { chave: "disponivel", nome: "Disponível", cor: "var(--serie-disponivel)" },
  { chave: "emprestado", nome: "Emprestado", cor: "var(--serie-emprestado)" },
  { chave: "manutencao", nome: "Em manutenção", cor: "var(--serie-manutencao)" }
];

/** Eixo de números inteiros com passos "redondos" (1, 2, 5, 10, 20, 50...). */
export function escalaInteira(maximo, passosDesejados = 4) {
  const max = Math.max(1, maximo);
  const bruto = max / passosDesejados;
  const potencia = 10 ** Math.floor(Math.log10(Math.max(bruto, 1)));
  const passo = Math.max(1, [1, 2, 5, 10].map((m) => m * potencia).find((p) => p >= bruto) || 10 * potencia);
  const topo = Math.ceil(max / passo) * passo;
  const ticks = [];
  for (let valor = 0; valor <= topo; valor += passo) ticks.push(valor);
  return { topo, ticks };
}

/**
 * Percentuais inteiros que somam exatamente 100 (método dos maiores restos),
 * para que a legenda da composição feche a conta.
 */
export function percentuaisInteiros(valores) {
  const total = valores.reduce((s, v) => s + v, 0);
  if (!total) return valores.map(() => 0);
  const brutos = valores.map((v) => (v / total) * 100);
  const base = brutos.map(Math.floor);
  let faltam = 100 - base.reduce((s, v) => s + v, 0);
  const ordem = brutos.map((b, i) => [b - Math.floor(b), i]).sort((a, b) => b[0] - a[0]);
  for (const [, i] of ordem) {
    if (faltam <= 0) break;
    base[i] += 1;
    faltam -= 1;
  }
  return base;
}

export function plural(n, singular, pluralTexto) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}
