import { Link } from "react-router-dom";
import { formatarData } from "../../util/formatacao.js";
import Tabela from "../ui/Tabela.jsx";
import Etiqueta from "../ui/Etiqueta.jsx";

/** Histórico de manutenções. Usado na tela de Manutenções e nos detalhes do equipamento. */
export default function TabelaManutencoes({ manutencoes, mostrarEquipamento = true }) {
  const colunas = [
    mostrarEquipamento && { titulo: "Equipamento", render: (m) => <Link to={`/equipamentos/${m.equipamentoId}`}>{m.equipamentoNome}</Link> },
    { titulo: "Descrição", render: (m) => m.descricao },
    { titulo: "Início", render: (m) => formatarData(m.dataInicio) },
    { titulo: "Conclusão", render: (m) => formatarData(m.dataConclusao) },
    { titulo: "Situação", render: (m) => <Etiqueta situacao={m.situacao} /> },
    { titulo: "Observações", render: (m) => m.observacoes || "—" }
  ].filter(Boolean);

  return <Tabela legenda="Manutenções registradas" colunas={colunas} linhas={manutencoes} vazio="Nenhuma manutenção registrada." />;
}
