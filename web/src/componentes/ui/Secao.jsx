import { useId } from "react";

/**
 * Cartão de conteúdo com título. O id gerado liga o <section> ao seu <h2>
 * para leitores de tela. "descricao" explica o conteúdo em uma linha e
 * "acao" fica à direita do título (um link ou um seletor de visualização).
 */
export default function Secao({ titulo, descricao, acao, className, children }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={className ? `cartao ${className}` : "cartao"}>
      <div className="cartao-cabecalho">
        <div>
          <h2 id={id}>{titulo}</h2>
          {descricao && <p className="cartao-descricao">{descricao}</p>}
        </div>
        {acao && <div className="cartao-acao">{acao}</div>}
      </div>
      {children}
    </section>
  );
}
