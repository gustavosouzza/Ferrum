import { Link } from "react-router-dom";
import { formatarData, hojeISO } from "../../util/formatacao.js";
import { diasEntre } from "../../util/datas.js";
import { plural } from "../../util/graficos.js";
import Tabela from "../ui/Tabela.jsx";
import Etiqueta from "../ui/Etiqueta.jsx";

/** Duração do serviço: até a conclusão ou, se ainda aberto, até hoje. */
function duracao(m, hoje) {
  const dias = diasEntre(m.dataInicio, m.dataConclusao || hoje);
  return m.dataConclusao ? plural(dias, "dia", "dias") : `${plural(dias, "dia", "dias")} até agora`;
}

/** Histórico de manutenções. Usado na tela de Manutenções e nos detalhes do equipamento. */
export default function TabelaManutencoes({ manutencoes, mostrarEquipamento = true }) {
  const hoje = hojeISO();
  const colunas = [
    mostrarEquipamento && { titulo: "Equipamento", render: (m) => <Link to={`/equipamentos/${m.equipamentoId}`}>{m.equipamentoNome}</Link> },
    { titulo: "Descrição", render: (m) => m.descricao },
    { titulo: "Início", render: (m) => formatarData(m.dataInicio) },
    { titulo: "Conclusão", render: (m) => formatarData(m.dataConclusao) },
    { titulo: "Duração", render: (m) => duracao(m, hoje) },
    { titulo: "Situação", render: (m) => <Etiqueta situacao={m.situacao} /> },
    { titulo: "Observações", render: (m) => m.observacoes || "—" }
  ].filter(Boolean);

  return <Tabela legenda="Manutenções registradas" colunas={colunas} linhas={manutencoes} vazio="Nenhuma manutenção registrada." />;
}
