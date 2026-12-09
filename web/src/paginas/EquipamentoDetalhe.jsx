import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import { formatarData } from "../util/formatacao.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Etiqueta from "../componentes/ui/Etiqueta.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import ExcluirEquipamento from "../componentes/equipamentos/ExcluirEquipamento.jsx";
import TabelaEmprestimos from "../componentes/emprestimos/TabelaEmprestimos.jsx";
import TabelaManutencoes from "../componentes/manutencoes/TabelaManutencoes.jsx";
import EquipamentoInexistente from "./EquipamentoInexistente.jsx";

/** Passo "visualizar" da jornada: dados do equipamento e seus históricos. */
export default function EquipamentoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dados, carregando, erro, recarregar } = useConsulta(
    () => Promise.all([
      api.buscarEquipamento(id),
      api.listarEmprestimos({ equipamentoId: id }),
      api.listarManutencoes({ equipamentoId: id })
    ]),
    [id]
  );

  if (erro?.status === 404) return <EquipamentoInexistente />;

  return (
    <>
      <p className="voltar"><Link to="/equipamentos">← Voltar para equipamentos</Link></p>
      {carregando && !dados && <Carregando mensagem="Consultando equipamento..." />}
      {erro && <MensagemErro erro={erro} aoTentarNovamente={recarregar} />}
      {dados && <Detalhes dados={dados} aoExcluido={() => navigate("/equipamentos")} />}
    </>
  );
}

function Detalhes({ dados, aoExcluido }) {
  const { nomeCategoria } = useFerrum();
  const [equipamento, emprestimos, manutencoes] = dados;
  const disponivel = equipamento.situacao === "disponivel";
  return (
    <>
      <CabecalhoPagina titulo={equipamento.nome}>
        <Link className="button primary" to={`/equipamentos/${equipamento.id}/editar`}>Editar</Link>
        {disponivel && <Link className="button" to={`/emprestimos?equipamento=${equipamento.id}`}>Emprestar</Link>}
        {disponivel && <Link className="button" to={`/manutencoes?equipamento=${equipamento.id}`}>Enviar para manutenção</Link>}
        <ExcluirEquipamento equipamento={equipamento} aoExcluido={aoExcluido} />
      </CabecalhoPagina>

      <Secao titulo="Dados do equipamento">
        <dl className="detalhes">
          <div><dt>Identificação (patrimônio)</dt><dd>{equipamento.identificacao}</dd></div>
          <div><dt>Categoria</dt><dd>{nomeCategoria(equipamento.categoria)}</dd></div>
          <div><dt>Situação</dt><dd><Etiqueta situacao={equipamento.situacao} /></dd></div>
          <div><dt>Cadastrado em</dt><dd>{formatarData(equipamento.dataCadastro)}</dd></div>
          <div className="largo"><dt>Descrição</dt><dd>{equipamento.descricao || "—"}</dd></div>
        </dl>
      </Secao>

      <Secao titulo="Histórico de empréstimos">
        <TabelaEmprestimos emprestimos={emprestimos} mostrarEquipamento={false} />
      </Secao>
      <Secao titulo="Histórico de manutenções">
        <TabelaManutencoes manutencoes={manutencoes} mostrarEquipamento={false} />
      </Secao>
    </>
  );
}
