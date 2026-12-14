import { formatarDataHora } from "../../util/formatacao.js";

// O texto vem do servidor no formato "Ação — equipamento — responsável".
// A primeira parte escolhe o ícone; o restante vira a linha de detalhe.
const ICONES = [
  ["Empréstimo", "i-arrow-left-right"],
  ["Devolução", "i-arrow-return-left"],
  ["Manutenção", "i-wrench-adjustable"],
  ["Equipamento", "i-box-seam"]
];

function separar(texto) {
  const [acao, ...resto] = texto.split(" — ");
  const icone = (ICONES.find(([inicio]) => acao.startsWith(inicio)) || [null, "i-clock-history"])[1];
  return { acao, detalhe: resto.join(", "), icone };
}

export default function ListaMovimentacoes({ movimentacoes }) {
  if (movimentacoes.length === 0) return <p className="estado-vazio">Nenhuma movimentação registrada ainda.</p>;
  return (
    <ol id="lista-movimentacoes" className="atividade">
      {movimentacoes.map((mov, indice) => {
        const { acao, detalhe, icone } = separar(mov.texto);
        return (
          <li key={`${indice}-${mov.ts}`}>
            <span className="atividade-icone" aria-hidden="true"><i className={`icon ${icone}`} /></span>
            <span className="atividade-texto">
              <span className="atividade-acao">{acao}</span>
              {detalhe && <span className="atividade-detalhe">{detalhe}</span>}
            </span>
            <time dateTime={mov.ts}>{formatarDataHora(mov.ts)}</time>
          </li>
        );
      })}
    </ol>
  );
}
