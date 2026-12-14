import { useState } from "react";
import Secao from "../ui/Secao.jsx";
import Tabela from "../ui/Tabela.jsx";
import Icone from "../ui/Icone.jsx";

/** Legenda das séries: amostra retangular (como as barras) + nome em cor de texto. */
export function Legenda({ itens }) {
  return (
    <ul className="legenda">
      {itens.map((item) => (
        <li key={item.nome}>
          <span className="legenda-amostra" style={{ background: item.cor }} aria-hidden="true" />
          {item.nome}
        </li>
      ))}
    </ul>
  );
}

/**
 * Cartão de gráfico com alternância entre gráfico e tabela. A tabela é a versão
 * acessível do gráfico: todo valor pode ser lido sem depender de cor ou de mouse.
 */
export default function CartaoGrafico({ titulo, descricao, legenda, tabela, className, children }) {
  const [modo, setModo] = useState("grafico");
  const alternar = (
    <div className="alternar-visao" role="group" aria-label="Modo de exibição">
      <button type="button" className="icone-botao" aria-pressed={modo === "grafico"} onClick={() => setModo("grafico")} title="Ver gráfico">
        <Icone nome="grafico" tamanho={17} />
        <span className="visualmente-oculto">Gráfico</span>
      </button>
      <button type="button" className="icone-botao" aria-pressed={modo === "tabela"} onClick={() => setModo("tabela")} title="Ver tabela">
        <Icone nome="tabela" tamanho={17} />
        <span className="visualmente-oculto">Tabela</span>
      </button>
    </div>
  );

  return (
    <Secao titulo={titulo} descricao={descricao} acao={alternar} className={className ? `cartao-grafico ${className}` : "cartao-grafico"}>
      {modo === "grafico" && legenda && <Legenda itens={legenda} />}
      {modo === "grafico"
        ? children
        : <Tabela legenda={titulo} colunas={tabela.colunas} linhas={tabela.linhas} />}
    </Secao>
  );
}
