import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import { formatarData, hojeISO } from "../util/formatacao.js";
import { diasEntre, prazoRelativo } from "../util/datas.js";
import { plural } from "../util/graficos.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Etiqueta from "../componentes/ui/Etiqueta.jsx";
import Plaqueta from "../componentes/ui/Plaqueta.jsx";
import Icone from "../componentes/ui/Icone.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import CartaoIndicador from "../componentes/dashboard/CartaoIndicador.jsx";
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
      <p className="voltar"><Link to="/equipamentos"><Icone nome="voltar" tamanho={16} />Voltar para equipamentos</Link></p>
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
  const emAberto = emprestimos.filter((e) => e.situacao === "aberto").length;
  const emAndamento = manutencoes.filter((m) => m.situacao === "em-andamento").length;
  const datas = [
    equipamento.dataCadastro,
    ...emprestimos.flatMap((e) => [e.dataEmprestimo, e.dataDevolucao]),
    ...manutencoes.flatMap((m) => [m.dataInicio, m.dataConclusao])
  ].filter(Boolean).sort();
  const ultimo = datas[datas.length - 1];
  const diasDesdeUltimo = diasEntre(ultimo, hojeISO());

  return (
    <>
      <CabecalhoPagina
        titulo={equipamento.nome}
        meta={<>
          <Plaqueta codigo={equipamento.identificacao} />
          <Etiqueta situacao={equipamento.situacao} />
          <span>{nomeCategoria(equipamento.categoria)}</span>
        </>}
      >
        {disponivel && <Link className="button primary" to={`/emprestimos?equipamento=${equipamento.id}`}>Emprestar</Link>}
        {disponivel && <Link className="button" to={`/manutencoes?equipamento=${equipamento.id}`}>Enviar para manutenção</Link>}
        <Link className="button" to={`/equipamentos/${equipamento.id}/editar`}>Editar</Link>
        <ExcluirEquipamento equipamento={equipamento} aoExcluido={aoExcluido} />
      </CabecalhoPagina>

      <section aria-labelledby="historico-resumo">
        <h2 id="historico-resumo" className="visualmente-oculto">Resumo do histórico</h2>
        <dl className="indicadores indicadores-3">
          <CartaoIndicador icone="i-arrow-left-right" serie="emprestado" rotulo="Empréstimos registrados" valor={emprestimos.length}
            detalhe={emAberto ? plural(emAberto, "em aberto agora", "em aberto agora") : "Nenhum em aberto"} />
          <CartaoIndicador icone="i-wrench-adjustable" serie="manutencao" rotulo="Manutenções registradas" valor={manutencoes.length}
            detalhe={emAndamento ? plural(emAndamento, "em andamento", "em andamento") : "Nenhuma em andamento"} />
          <CartaoIndicador icone="i-clock-history" rotulo="Último registro" valor={formatarData(ultimo)}
            detalhe={diasDesdeUltimo <= 0 ? "Hoje" : prazoRelativo(-diasDesdeUltimo).replace(/^./, (c) => c.toUpperCase())} />
        </dl>
      </section>

      <Secao titulo="Dados do equipamento">
        <dl className="detalhes">
          <div><dt>Identificação (patrimônio)</dt><dd><Plaqueta codigo={equipamento.identificacao} /></dd></div>
          <div><dt>Categoria</dt><dd>{nomeCategoria(equipamento.categoria)}</dd></div>
          <div><dt>Situação</dt><dd><Etiqueta situacao={equipamento.situacao} /></dd></div>
          <div><dt>Cadastrado em</dt><dd>{formatarData(equipamento.dataCadastro)}</dd></div>
          <div className="largo"><dt>Descrição</dt><dd>{equipamento.descricao || "Sem descrição."}</dd></div>
        </dl>
      </Secao>

      <Secao titulo="Histórico de empréstimos" descricao="Retiradas e devoluções deste equipamento.">
        <TabelaEmprestimos emprestimos={emprestimos} mostrarEquipamento={false} />
      </Secao>
      <Secao titulo="Histórico de manutenções" descricao="Serviços realizados ou em andamento.">
        <TabelaManutencoes manutencoes={manutencoes} mostrarEquipamento={false} />
      </Secao>
    </>
  );
}
