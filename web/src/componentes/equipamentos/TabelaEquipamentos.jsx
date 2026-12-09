import { Link } from "react-router-dom";
import { useFerrum } from "../../estado/FerrumContext.jsx";
import Tabela from "../ui/Tabela.jsx";
import Etiqueta from "../ui/Etiqueta.jsx";
import ExcluirEquipamento from "./ExcluirEquipamento.jsx";

export default function TabelaEquipamentos({ equipamentos }) {
  const { nomeCategoria } = useFerrum();
  const colunas = [
    { titulo: "Nome", render: (e) => <Link to={`/equipamentos/${e.id}`}>{e.nome}</Link> },
    { titulo: "Patrimônio", render: (e) => e.identificacao },
    { titulo: "Categoria", render: (e) => nomeCategoria(e.categoria) },
    { titulo: "Situação", render: (e) => <Etiqueta situacao={e.situacao} /> },
    {
      titulo: "Ações",
      render: (e) => (
        <span className="acoes-linha">
          <Link className="btn-link" to={`/equipamentos/${e.id}`}>Ver<span className="visualmente-oculto"> {e.nome}</span></Link>
          <Link className="btn-link" to={`/equipamentos/${e.id}/editar`}>Editar<span className="visualmente-oculto"> {e.nome}</span></Link>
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
