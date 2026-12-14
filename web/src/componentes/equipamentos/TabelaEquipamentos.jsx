import { Link } from "react-router-dom";
import { useFerrum } from "../../estado/FerrumContext.jsx";
import { formatarData } from "../../util/formatacao.js";
import Tabela from "../ui/Tabela.jsx";
import Etiqueta from "../ui/Etiqueta.jsx";
import Plaqueta from "../ui/Plaqueta.jsx";
import Icone from "../ui/Icone.jsx";
import ExcluirEquipamento from "./ExcluirEquipamento.jsx";

export default function TabelaEquipamentos({ equipamentos }) {
  const { nomeCategoria } = useFerrum();
  const colunas = [
    {
      titulo: "Equipamento",
      render: (e) => (
        <>
          <Link to={`/equipamentos/${e.id}`}>{e.nome}</Link>
          <span className="celula-secundaria">{nomeCategoria(e.categoria)}</span>
        </>
      )
    },
    { titulo: "Patrimônio", render: (e) => <Plaqueta codigo={e.identificacao} /> },
    { titulo: "Situação", render: (e) => <Etiqueta situacao={e.situacao} /> },
    { titulo: "Cadastrado em", render: (e) => formatarData(e.dataCadastro) },
    {
      titulo: "Ações",
      classe: "coluna-acoes",
      render: (e) => (
        <span className="acoes-linha">
          <Link className="icone-botao" to={`/equipamentos/${e.id}`} title="Ver detalhes">
            <Icone nome="olho" tamanho={17} />
            <span className="visualmente-oculto">Ver {e.nome}</span>
          </Link>
          <Link className="icone-botao" to={`/equipamentos/${e.id}/editar`} title="Editar">
            <Icone nome="lapis" tamanho={17} />
            <span className="visualmente-oculto">Editar {e.nome}</span>
          </Link>
          <ExcluirEquipamento equipamento={e} compacto />
        </span>
      )
    }
  ];
  return (
    <Tabela
      legenda="Equipamentos cadastrados e sua situação atual"
      colunas={colunas}
      linhas={equipamentos}
      vazio="Nenhum equipamento encontrado para os filtros selecionados."
    />
  );
}
