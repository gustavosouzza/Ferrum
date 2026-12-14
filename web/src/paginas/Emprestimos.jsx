import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import { hojeISO } from "../util/formatacao.js";
import { plural } from "../util/graficos.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import CartaoIndicador from "../componentes/dashboard/CartaoIndicador.jsx";
import FormEmprestimo from "../componentes/emprestimos/FormEmprestimo.jsx";
import FormDevolucao from "../componentes/emprestimos/FormDevolucao.jsx";
import TabelaEmprestimos from "../componentes/emprestimos/TabelaEmprestimos.jsx";

export default function Emprestimos() {
  const [params] = useSearchParams();
  const { equipamentos, status, carregarEquipamentos, notificar } = useFerrum();
  const historico = useConsulta(() => api.listarEmprestimos(), []);

  useEffect(() => { carregarEquipamentos(); }, [carregarEquipamentos]);

  const disponiveis = equipamentos.filter((e) => e.situacao === "disponivel");
  const lista = historico.dados || [];
  const abertos = lista.filter((e) => e.situacao === "aberto");
  const hoje = hojeISO();
  const atrasados = abertos.filter((e) => e.previsaoDevolucao < hoje).length;
  const devolvidos = lista.length - abertos.length;
  const equipamentosProntos = status === "pronto" || equipamentos.length > 0;

  // Depois de uma operação, o histórico e a lista global de equipamentos são atualizados.
  function aposOperacao(mensagem) {
    notificar(mensagem);
    historico.recarregar();
    carregarEquipamentos();
  }

  return (
    <>
      <CabecalhoPagina titulo="Empréstimos" subtitulo="Retiradas, devoluções e histórico de uso dos equipamentos." />

      {historico.dados && (
        <section aria-labelledby="emprestimos-resumo">
          <h2 id="emprestimos-resumo" className="visualmente-oculto">Resumo dos empréstimos</h2>
          <dl className="indicadores">
            <CartaoIndicador icone="i-arrow-left-right" serie="emprestado" rotulo="Em aberto" valor={abertos.length}
              detalhe={plural(disponiveis.length, "equipamento disponível", "equipamentos disponíveis")} />
            <CartaoIndicador icone="i-clock-history" rotulo="Devoluções atrasadas" valor={atrasados}
              detalhe={atrasados ? "Passaram da data prevista" : "Nenhum atraso no momento"} alerta={atrasados > 0} />
            <CartaoIndicador icone="i-arrow-return-left" serie="disponivel" rotulo="Devolvidos" valor={devolvidos}
              detalhe="Empréstimos encerrados" />
            <CartaoIndicador icone="i-list-ul" rotulo="Total registrado" valor={lista.length}
              detalhe="Desde o início do controle" />
          </dl>
        </section>
      )}

      <div className="form-columns">
        <Secao titulo="Registrar empréstimo" descricao="Só aparecem na lista os equipamentos disponíveis.">
          {equipamentosProntos
            ? <FormEmprestimo equipamentos={disponiveis} equipamentoInicial={params.get("equipamento") || ""}
                aoRegistrado={() => aposOperacao("Empréstimo registrado com sucesso.")} />
            : <Carregando mensagem="Consultando equipamentos disponíveis..." />}
        </Secao>
        <Secao titulo="Registrar devolução" descricao="A devolução libera o equipamento para um novo uso.">
          {historico.dados
            ? <FormDevolucao abertos={abertos} aoRegistrada={() => aposOperacao("Devolução registrada com sucesso.")} />
            : !historico.erro && <Carregando mensagem="Consultando empréstimos em aberto..." />}
        </Secao>
      </div>
      <Secao titulo="Histórico de empréstimos" descricao="Todos os empréstimos, abertos e encerrados.">
        {historico.carregando && !historico.dados && <Carregando mensagem="Consultando empréstimos..." />}
        {historico.erro && <MensagemErro erro={historico.erro} aoTentarNovamente={historico.recarregar} />}
        {historico.dados && <TabelaEmprestimos emprestimos={historico.dados} />}
      </Secao>
    </>
  );
}
