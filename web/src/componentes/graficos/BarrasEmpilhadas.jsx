import Dica, { useDica } from "./Dica.jsx";
import { escalaInteira } from "../../util/graficos.js";

/**
 * Barras horizontais empilhadas: uma barra por linha (ex.: categoria),
 * dividida pelas séries (ex.: situação). O total aparece na ponta da barra;
 * os valores de cada parte ficam na dica e na tabela do cartão.
 */
export default function BarrasEmpilhadas({ linhas, series }) {
  const { ref, dica, mostrar, esconder } = useDica();
  const totais = linhas.map((l) => series.reduce((soma, s) => soma + (l.valores[s.chave] || 0), 0));
  const { topo, ticks } = escalaInteira(Math.max(0, ...totais));
  const pct = (v) => `${(v / topo) * 100}%`;

  return (
    <div className="grafico barras-empilhadas" ref={ref} onPointerLeave={esconder}>
      <div className="be-grade" aria-hidden="true">
        {ticks.map((t) => <span key={t} style={{ left: pct(t) }} />)}
      </div>

      {linhas.map((linha, i) => {
        const total = totais[i];
        const partes = series.map((s) => ({ ...s, valor: linha.valores[s.chave] || 0 }));
        const descricao = `${linha.rotulo}: ${partes.map((p) => `${p.valor} ${p.nome.toLowerCase()}`).join(", ")}. Total ${total}.`;
        const conteudo = {
          titulo: linha.rotulo,
          linhas: partes.map((p) => ({ nome: p.nome, cor: p.cor, valor: p.valor })),
          rodape: `Total: ${total}`
        };
        return (
          <div
            key={linha.id}
            className="be-linha"
            tabIndex={0}
            aria-label={descricao}
            onPointerMove={(e) => mostrar(e, conteudo)}
            onFocus={(e) => mostrar(e, conteudo)}
            onBlur={esconder}
          >
            <span className="be-rotulo" aria-hidden="true">{linha.rotulo}</span>
            <span className="be-trilho" aria-hidden="true">
              <span className="be-barra" style={{ width: pct(total) }}>
                {partes.filter((p) => p.valor > 0).map((p) => (
                  <span key={p.chave} className="be-segmento" style={{ flexGrow: p.valor, background: p.cor }} />
                ))}
              </span>
              <span className="be-total" style={{ left: pct(total) }}>{total}</span>
            </span>
          </div>
        );
      })}

      <div className="be-eixo" aria-hidden="true">
        {ticks.map((t) => <span key={t} style={{ left: pct(t) }}>{t}</span>)}
      </div>
      <Dica dica={dica} />
    </div>
  );
}
