import { Link } from "react-router-dom";
import { formatarData, hojeISO } from "../../util/formatacao.js";
import { diasEntre, prazoRelativo } from "../../util/datas.js";
import Tabela from "../ui/Tabela.jsx";
import Etiqueta from "../ui/Etiqueta.jsx";
import Avatar from "../ui/Avatar.jsx";

/** Histórico de empréstimos. Usado na tela de Empréstimos e nos detalhes do equipamento. */
export default function TabelaEmprestimos({ emprestimos, mostrarEquipamento = true }) {
  const hoje = hojeISO();
  const atrasado = (e) => e.situacao === "aberto" && e.previsaoDevolucao < hoje;
  const colunas = [
    mostrarEquipamento && { titulo: "Equipamento", render: (e) => <Link to={`/equipamentos/${e.equipamentoId}`}>{e.equipamentoNome}</Link> },
    { titulo: "Responsável", render: (e) => <Avatar nome={e.responsavel} /> },
    { titulo: "Retirada", render: (e) => formatarData(e.dataEmprestimo) },
    { titulo: "Previsão", render: (e) => formatarData(e.previsaoDevolucao) },
    { titulo: "Devolução", render: (e) => formatarData(e.dataDevolucao) },
    {
      titulo: "Situação",
      render: (e) => (atrasado(e)
        ? <Etiqueta situacao="atrasado" texto={`Atrasado ${prazoRelativo(diasEntre(hoje, e.previsaoDevolucao))}`} />
        : <Etiqueta situacao={e.situacao} />)
    },
    { titulo: "Observações", render: (e) => e.observacoes || "—" }
  ].filter(Boolean);

  return (
    <Tabela
      legenda="Empréstimos registrados"
      colunas={colunas}
      linhas={emprestimos}
      classeLinha={(e) => (atrasado(e) ? "linha-atrasada" : undefined)}
      vazio="Nenhum empréstimo registrado."
    />
  );
}
