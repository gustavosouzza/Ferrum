import Dica, { useDica } from "./Dica.jsx";
import { escalaInteira } from "../../util/graficos.js";

/**
 * Colunas agrupadas por período (ex.: mês), uma coluna por série.
 * Um único eixo vertical, de zero até um valor "redondo".
 */
export default function ColunasAgrupadas({ grupos, series, altura = 190 }) {
  const { ref, dica, mostrar, esconder } = useDica();
  const maximo = Math.max(0, ...grupos.flatMap((g) => series.map((s) => g.valores[s.chave] || 0)));
  const { topo, ticks } = escalaInteira(maximo);
  const pct = (v) => `${(v / topo) * 100}%`;

  return (
    <div className="grafico colunas" ref={ref} style={{ "--altura": `${altura}px` }} onPointerLeave={esconder}>
      <div className="col-eixo" aria-hidden="true">
        {ticks.map((t) => <span key={t} style={{ bottom: pct(t) }}>{t}</span>)}
      </div>
      <div className="col-plot">
        <div className="col-grade" aria-hidden="true">
          {ticks.map((t) => <span key={t} style={{ bottom: pct(t) }} />)}
        </div>
        {grupos.map((grupo) => {
          const partes = series.map((s) => ({ ...s, valor: grupo.valores[s.chave] || 0 }));
          const descricao = `${grupo.rotuloLongo}: ${partes.map((p) => `${p.valor} ${p.nome.toLowerCase()}`).join(", ")}.`;
          const conteudo = { titulo: grupo.rotuloLongo, linhas: partes.map((p) => ({ nome: p.nome, cor: p.cor, valor: p.valor })) };
          return (
            <div
              key={grupo.id}
              className="col-grupo"
              tabIndex={0}
              aria-label={descricao}
              onPointerMove={(e) => mostrar(e, conteudo)}
              onFocus={(e) => mostrar(e, conteudo)}
              onBlur={esconder}
            >
              <span className="col-barras" aria-hidden="true">
                {partes.map((p) => (
                  <span key={p.chave} className="col-barra" style={{ height: pct(p.valor), background: p.cor }} />
                ))}
              </span>
              <span className="col-rotulo" aria-hidden="true">{grupo.rotulo}</span>
            </div>
          );
        })}
      </div>
      <Dica dica={dica} />
    </div>
  );
}
