import { formatarDataHora } from "../../util/formatacao.js";

export default function ListaMovimentacoes({ movimentacoes }) {
  if (movimentacoes.length === 0) return <p className="estado-vazio">Nenhuma movimentação registrada ainda.</p>;
  return (
    <ol id="lista-movimentacoes">
      {movimentacoes.map((mov, indice) => (
        <li key={`${indice}-${mov.ts}`}>
          <span>{mov.texto}</span>
          <time dateTime={mov.ts}>{formatarDataHora(mov.ts)}</time>
        </li>
      ))}
    </ol>
  );
}
