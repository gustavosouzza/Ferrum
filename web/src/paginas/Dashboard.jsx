import { Link } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useConsulta } from "../hooks/useConsulta.js";
import { formatarData } from "../util/formatacao.js";
import Secao from "../componentes/ui/Secao.jsx";
import Tabela from "../componentes/ui/Tabela.jsx";
import Etiqueta from "../componentes/ui/Etiqueta.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import CartaoIndicador from "../componentes/dashboard/CartaoIndicador.jsx";
import ListaMovimentacoes from "../componentes/dashboard/ListaMovimentacoes.jsx";

const hojeExtenso = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function Dashboard() {
  const { dados, carregando, erro, recarregar } = useConsulta(api.resumo);

  return (
    <>
      <div className="hero">
        <div className="hero-body">
          <p className="date">{hojeExtenso.format(new Date())}</p>
          <h1>Visão geral</h1>
          <div className="hero-actions">
            <Link className="button primary" to="/equipamentos/novo"><i aria-hidden="true" className="icon i-plus-lg" />Novo equipamento</Link>
            <Link className="button ghost" to="/emprestimos">Registrar empréstimo<i aria-hidden="true" className="icon i-arrow-up-right" /></Link>
          </div>
        </div>
        <div className="blueprint" aria-hidden="true" />
      </div>

      {carregando && !dados && <Carregando mensagem="Carregando o painel..." />}
      {erro && <MensagemErro erro={erro} aoTentarNovamente={recarregar} />}
      {dados && <Painel resumo={dados} />}
    </>
  );
}

function Painel({ resumo }) {
  const { stats, pendentes, equipamentos, movimentacoes, hoje } = resumo;
  const nomes = new Map(equipamentos.map((e) => [e.id, e.nome]));
  const ordenados = [...pendentes].sort((a, b) => a.previsaoDevolucao.localeCompare(b.previsaoDevolucao));
  const colunas = [
    { titulo: "Equipamento", render: (e) => <Link to={`/equipamentos/${e.equipamentoId}`}>{nomes.get(e.equipamentoId) || "—"}</Link> },
    { titulo: "Responsável", render: (e) => e.responsavel },
    { titulo: "Data do empréstimo", render: (e) => formatarData(e.dataEmprestimo) },
    {
      titulo: "Previsão de devolução",
      render: (e) => <>{formatarData(e.previsaoDevolucao)} {e.previsaoDevolucao < hoje && <Etiqueta situacao="atrasado" />}</>
    }
  ];

  return (
    <>
      <section aria-labelledby="resumo-titulo">
        <h2 id="resumo-titulo">Resumo dos equipamentos</h2>
        <dl className="stats-grid">
          <CartaoIndicador icone="i-box-seam" rotulo="Total de equipamentos" valor={stats.total} />
          <CartaoIndicador icone="i-check2-circle" rotulo="Disponíveis" valor={stats.disponiveis} />
          <CartaoIndicador icone="i-arrow-left-right" rotulo="Emprestados" valor={stats.emprestados} />
          <CartaoIndicador icone="i-wrench-adjustable" rotulo="Em manutenção" valor={stats.emManutencao} />
        </dl>
      </section>

      <div className="dashboard-columns">
        <Secao
          titulo="Empréstimos pendentes"
          acao={<Link className="section-link" to="/emprestimos" aria-label="Ver todos os empréstimos"><i aria-hidden="true" className="icon i-arrow-up-right" /></Link>}
        >
          <Tabela
            legenda="Empréstimos com devolução ainda não realizada"
            colunas={colunas}
            linhas={ordenados}
            classeLinha={(e) => (e.previsaoDevolucao < hoje ? "linha-atrasada" : undefined)}
            vazio="Não há empréstimos pendentes no momento."
          />
        </Secao>
        <Secao titulo="Movimentações recentes">
          <ListaMovimentacoes movimentacoes={movimentacoes} />
        </Secao>
      </div>
    </>
  );
}
