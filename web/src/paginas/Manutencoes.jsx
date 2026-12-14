import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import { diasEntre } from "../util/datas.js";
import { plural } from "../util/graficos.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import CartaoIndicador from "../componentes/dashboard/CartaoIndicador.jsx";
import FormManutencao from "../componentes/manutencoes/FormManutencao.jsx";
import FormConclusao from "../componentes/manutencoes/FormConclusao.jsx";
import TabelaManutencoes from "../componentes/manutencoes/TabelaManutencoes.jsx";

export default function Manutencoes() {
  const [params] = useSearchParams();
  const { equipamentos, status, carregarEquipamentos, notificar } = useFerrum();
  const historico = useConsulta(() => api.listarManutencoes(), []);

  useEffect(() => { carregarEquipamentos(); }, [carregarEquipamentos]);

  const disponiveis = equipamentos.filter((e) => e.situacao === "disponivel");
  const lista = historico.dados || [];
  const abertas = lista.filter((m) => m.situacao === "em-andamento");
  const concluidas = lista.filter((m) => m.situacao === "concluida" && m.dataConclusao);
  const mediaDias = concluidas.length
    ? Math.round(concluidas.reduce((s, m) => s + diasEntre(m.dataInicio, m.dataConclusao), 0) / concluidas.length)
    : null;
  const equipamentosProntos = status === "pronto" || equipamentos.length > 0;

  function aposOperacao(mensagem) {
    notificar(mensagem);
    historico.recarregar();
    carregarEquipamentos();
  }

  return (
    <>
      <CabecalhoPagina titulo="Manutenções" subtitulo="Serviços em andamento, conclusões e histórico de reparos." />

      {historico.dados && (
        <section aria-labelledby="manutencoes-resumo">
          <h2 id="manutencoes-resumo" className="visualmente-oculto">Resumo das manutenções</h2>
          <dl className="indicadores">
            <CartaoIndicador icone="i-wrench-adjustable" serie="manutencao" rotulo="Em andamento" valor={abertas.length}
              detalhe={abertas.length ? "Equipamentos fora de uso" : "Nenhum equipamento parado"} />
            <CartaoIndicador icone="i-clipboard-check" serie="disponivel" rotulo="Concluídas" valor={concluidas.length}
              detalhe="Serviços encerrados" />
            <CartaoIndicador icone="i-clock-history" rotulo="Tempo médio de reparo" valor={mediaDias === null ? "—" : plural(mediaDias, "dia", "dias")}
              detalhe="Nas manutenções concluídas" />
            <CartaoIndicador icone="i-list-ul" rotulo="Total registrado" valor={lista.length}
              detalhe="Desde o início do controle" />
          </dl>
        </section>
      )}

      <div className="form-columns">
        <Secao titulo="Registrar manutenção" descricao="O equipamento fica indisponível até a conclusão.">
          {equipamentosProntos
            ? <FormManutencao equipamentos={disponiveis} equipamentoInicial={params.get("equipamento") || ""}
                aoRegistrada={() => aposOperacao("Manutenção registrada com sucesso.")} />
            : <Carregando mensagem="Consultando equipamentos..." />}
        </Secao>
        <Secao titulo="Concluir manutenção" descricao="A conclusão devolve o equipamento ao uso.">
          {historico.dados
            ? <FormConclusao abertas={abertas} aoConcluida={() => aposOperacao("Manutenção concluída com sucesso.")} />
            : !historico.erro && <Carregando mensagem="Consultando manutenções em andamento..." />}
        </Secao>
      </div>
      <Secao titulo="Histórico de manutenções" descricao="Todos os serviços registrados, em andamento e concluídos.">
        {historico.carregando && !historico.dados && <Carregando mensagem="Consultando manutenções..." />}
        {historico.erro && <MensagemErro erro={historico.erro} aoTentarNovamente={historico.recarregar} />}
        {historico.dados && <TabelaManutencoes manutencoes={historico.dados} />}
      </Secao>
    </>
  );
}
