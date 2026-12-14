import { percentuaisInteiros } from "../../util/graficos.js";

/**
 * Composição de um todo: barra segmentada fina (sem texto) e, abaixo,
 * a lista com nome, quantidade e percentual de cada parte.
 */
export default function ComposicaoParque({ partes }) {
  const percentuais = percentuaisInteiros(partes.map((p) => p.valor));
  const resumo = partes.map((p, i) => `${p.nome}: ${p.valor} (${percentuais[i]}%)`).join(", ");

  return (
    <div className="composicao">
      <div className="segmentada" role="img" aria-label={resumo}>
        {partes.filter((p) => p.valor > 0).map((p) => (
          <span key={p.chave} className="segmento" style={{ flexGrow: p.valor, background: p.cor }} />
        ))}
      </div>
      <ul className="composicao-lista">
        {partes.map((p, i) => (
          <li key={p.chave}>
            <span className="legenda-amostra" style={{ background: p.cor }} aria-hidden="true" />
            <span className="composicao-nome">{p.nome}</span>
            <span className="composicao-valor">{p.valor}</span>
            <span className="composicao-pct">{percentuais[i]}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
