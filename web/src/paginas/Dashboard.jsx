import { Link } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import { formatarData } from "../util/formatacao.js";
import { diasEntre, prazoRelativo, ultimosMeses } from "../util/datas.js";
import { SERIES_SITUACAO, percentuaisInteiros, plural } from "../util/graficos.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Tabela from "../componentes/ui/Tabela.jsx";
import Etiqueta from "../componentes/ui/Etiqueta.jsx";
import Avatar from "../componentes/ui/Avatar.jsx";
import Plaqueta from "../componentes/ui/Plaqueta.jsx";
import Icone from "../componentes/ui/Icone.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import CartaoIndicador from "../componentes/dashboard/CartaoIndicador.jsx";
import ListaMovimentacoes from "../componentes/dashboard/ListaMovimentacoes.jsx";
import CartaoGrafico from "../componentes/graficos/CartaoGrafico.jsx";
import BarrasEmpilhadas from "../componentes/graficos/BarrasEmpilhadas.jsx";
import ColunasAgrupadas from "../componentes/graficos/ColunasAgrupadas.jsx";
import ComposicaoParque from "../componentes/graficos/ComposicaoParque.jsx";

const SERIES_MOVIMENTO = [
  { chave: "emprestimos", nome: "Empréstimos", cor: "var(--serie-emprestado)" },
  { chave: "manutencoes", nome: "Manutenções", cor: "var(--serie-manutencao)" }
];

export default function Dashboard() {
  // O painel usa o resumo da API e os históricos completos para o gráfico mensal.
  const { dados, carregando, erro, recarregar } = useConsulta(
    () => Promise.all([api.resumo(), api.listarEmprestimos(), api.listarManutencoes()])
  );

  return (
    <>
      <CabecalhoPagina titulo="Visão geral" subtitulo="Situação do parque, prazos e movimentações recentes.">
        <Link className="button" to="/emprestimos"><i aria-hidden="true" className="icon i-arrow-left-right" />Registrar empréstimo</Link>
        <Link className="button primary" to="/equipamentos/novo"><i aria-hidden="true" className="icon i-plus-lg" />Novo equipamento</Link>
      </CabecalhoPagina>

      {carregando && !dados && <Carregando mensagem="Carregando o painel..." />}
      {erro && <MensagemErro erro={erro} aoTentarNovamente={recarregar} />}
      {dados && <Painel resumo={dados[0]} emprestimos={dados[1]} manutencoes={dados[2]} />}
    </>
  );
}

function juntarNomes(nomes) {
  if (nomes.length <= 1) return nomes.join("");
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
}

function Painel({ resumo, emprestimos, manutencoes }) {
  const { nomeCategoria } = useFerrum();
  const { stats, pendentes, equipamentos, movimentacoes, hoje } = resumo;
  const porId = new Map(equipamentos.map((e) => [e.id, e]));
  const atrasados = pendentes.filter((p) => p.previsaoDevolucao < hoje);
  const [pctDisponivel, pctEmprestado, pctManutencao] =
    percentuaisInteiros([stats.disponiveis, stats.emprestados, stats.emManutencao]);

  // Situação por categoria: uma linha por categoria com itens, da maior para a menor.
  const porCategoria = new Map();
  for (const e of equipamentos) {
    const linha = porCategoria.get(e.categoria) || { id: e.categoria, rotulo: nomeCategoria(e.categoria), valores: {} };
    linha.valores[e.situacao] = (linha.valores[e.situacao] || 0) + 1;
    porCategoria.set(e.categoria, linha);
  }
  const total = (l) => SERIES_SITUACAO.reduce((s, serie) => s + (l.valores[serie.chave] || 0), 0);
  const linhasCategoria = [...porCategoria.values()].sort((a, b) => total(b) - total(a) || a.rotulo.localeCompare(b.rotulo));

  // Movimentação mensal: empréstimos (data de retirada) e manutenções (data de início).
  const meses = ultimosMeses(hoje, 6).map((m) => ({
    ...m,
    valores: {
      emprestimos: emprestimos.filter((e) => e.dataEmprestimo.startsWith(m.chave)).length,
      manutencoes: manutencoes.filter((x) => x.dataInicio.startsWith(m.chave)).length
    }
  }));
  const movimentosNoPeriodo = meses.reduce((s, m) => s + m.valores.emprestimos + m.valores.manutencoes, 0);

  const pendentesOrdenados = [...pendentes].sort((a, b) => a.previsaoDevolucao.localeCompare(b.previsaoDevolucao));
  const colunasPendentes = [
    {
      titulo: "Equipamento",
      render: (p) => (
        <>
          <Link to={`/equipamentos/${p.equipamentoId}`}>{porId.get(p.equipamentoId)?.nome || "—"}</Link>
          <span className="celula-secundaria">{nomeCategoria(porId.get(p.equipamentoId)?.categoria)}</span>
        </>
      )
    },
    { titulo: "Patrimônio", render: (p) => (porId.get(p.equipamentoId) ? <Plaqueta codigo={porId.get(p.equipamentoId).identificacao} /> : "—") },
    { titulo: "Responsável", render: (p) => <Avatar nome={p.responsavel} /> },
    { titulo: "Retirada", render: (p) => formatarData(p.dataEmprestimo) },
    { titulo: "Previsão", render: (p) => formatarData(p.previsaoDevolucao) },
    {
      titulo: "Prazo",
      render: (p) => {
        const dias = diasEntre(hoje, p.previsaoDevolucao);
        return dias < 0
          ? <Etiqueta situacao="atrasado" texto={`Atrasado ${prazoRelativo(dias)}`} />
          : <span className="prazo">{dias === 0 ? "Vence hoje" : `Vence ${prazoRelativo(dias)}`}</span>;
      }
    }
  ];

  return (
    <>
      {atrasados.length > 0 && (
        <div className="aviso-critico" role="status">
          <span className="aviso-icone"><Icone nome="alerta" tamanho={20} /></span>
          <div>
            <p className="aviso-titulo">{plural(atrasados.length, "devolução atrasada", "devoluções atrasadas")}</p>
            <p className="aviso-texto">
              {juntarNomes(atrasados.map((a) => porId.get(a.equipamentoId)?.nome || "Equipamento"))}{" "}
              {atrasados.length === 1 ? "passou" : "passaram"} da data prevista de devolução.
            </p>
          </div>
          <Link className="button" to="/emprestimos">Ver empréstimos</Link>
        </div>
      )}

      <section aria-labelledby="resumo-titulo">
        <h2 id="resumo-titulo" className="visualmente-oculto">Resumo dos equipamentos</h2>
        <dl className="indicadores">
          <CartaoIndicador icone="i-box-seam" rotulo="Total de equipamentos" valor={stats.total}
            detalhe={plural(porCategoria.size, "categoria em uso", "categorias em uso")} />
          <CartaoIndicador icone="i-check2-circle" serie="disponivel" rotulo="Disponíveis" valor={stats.disponiveis}
            detalhe={`${pctDisponivel}% do parque`} />
          <CartaoIndicador icone="i-arrow-left-right" serie="emprestado" rotulo="Emprestados" valor={stats.emprestados}
            detalhe={atrasados.length ? plural(atrasados.length, "devolução atrasada", "devoluções atrasadas") : `${pctEmprestado}% do parque, sem atrasos`}
            alerta={atrasados.length > 0} />
          <CartaoIndicador icone="i-wrench-adjustable" serie="manutencao" rotulo="Em manutenção" valor={stats.emManutencao}
            detalhe={`${pctManutencao}% do parque`} />
        </dl>
      </section>

      <div className="grade-2">
        <CartaoGrafico
          titulo="Situação por categoria"
          descricao="Quantos equipamentos de cada categoria estão disponíveis, emprestados ou em manutenção."
          legenda={SERIES_SITUACAO}
          tabela={{
            colunas: [
              { titulo: "Categoria", render: (l) => l.rotulo },
              ...SERIES_SITUACAO.map((s) => ({ titulo: s.nome, render: (l) => l.valores[s.chave] || 0 })),
              { titulo: "Total", render: (l) => total(l) }
            ],
            linhas: linhasCategoria
          }}
        >
          <BarrasEmpilhadas linhas={linhasCategoria} series={SERIES_SITUACAO} />
        </CartaoGrafico>

        <Secao titulo="Composição do parque" descricao="Situação atual de todos os equipamentos cadastrados.">
          <p className="numero-destaque">{pctDisponivel}%</p>
          <p className="numero-destaque-texto">do parque está disponível para uso agora</p>
          <ComposicaoParque
            partes={SERIES_SITUACAO.map((s) => ({
              ...s,
              valor: { disponivel: stats.disponiveis, emprestado: stats.emprestados, manutencao: stats.emManutencao }[s.chave]
            }))}
          />
        </Secao>
      </div>

      <div className="grade-2">
        <CartaoGrafico
          titulo="Movimentação mensal"
          descricao={`Empréstimos e manutenções iniciados nos últimos 6 meses: ${plural(movimentosNoPeriodo, "registro", "registros")}.`}
          legenda={SERIES_MOVIMENTO}
          tabela={{
            colunas: [
              { titulo: "Mês", render: (m) => m.rotuloLongo },
              ...SERIES_MOVIMENTO.map((s) => ({ titulo: s.nome, render: (m) => m.valores[s.chave] }))
            ],
            linhas: meses
          }}
        >
          <ColunasAgrupadas grupos={meses} series={SERIES_MOVIMENTO} altura={220} />
        </CartaoGrafico>

        <Secao titulo="Atividade recente" descricao="Últimos registros feitos no sistema.">
          <ListaMovimentacoes movimentacoes={movimentacoes} />
        </Secao>
      </div>

      <Secao
        titulo="Devoluções pendentes"
        descricao="Empréstimos em aberto, do prazo mais antigo para o mais recente."
        acao={<Link className="link-acao" to="/emprestimos">Ver todos<span className="visualmente-oculto"> os empréstimos</span></Link>}
      >
        <Tabela
          legenda="Empréstimos com devolução ainda não realizada"
          colunas={colunasPendentes}
          linhas={pendentesOrdenados}
          classeLinha={(p) => (p.previsaoDevolucao < hoje ? "linha-atrasada" : undefined)}
          vazio="Nenhum empréstimo em aberto no momento."
        />
      </Secao>
    </>
  );
}
