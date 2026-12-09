import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import FormEmprestimo from "../componentes/emprestimos/FormEmprestimo.jsx";
import FormDevolucao from "../componentes/emprestimos/FormDevolucao.jsx";
import TabelaEmprestimos from "../componentes/emprestimos/TabelaEmprestimos.jsx";

export default function Emprestimos() {
  const [params] = useSearchParams();
  const { equipamentos, status, carregarEquipamentos, notificar } = useFerrum();
  const historico = useConsulta(() => api.listarEmprestimos(), []);

  useEffect(() => { carregarEquipamentos(); }, [carregarEquipamentos]);

  const disponiveis = equipamentos.filter((e) => e.situacao === "disponivel");
  const abertos = (historico.dados || []).filter((e) => e.situacao === "aberto");
  const equipamentosProntos = status === "pronto" || equipamentos.length > 0;

  // Depois de uma operação, o histórico e a lista global de equipamentos são atualizados.
  function aposOperacao(mensagem) {
    notificar(mensagem);
    historico.recarregar();
    carregarEquipamentos();
  }

  return (
    <>
      <CabecalhoPagina titulo="Empréstimos" />
      <div className="form-columns">
        <Secao titulo="Registrar empréstimo">
          {equipamentosProntos
            ? <FormEmprestimo equipamentos={disponiveis} equipamentoInicial={params.get("equipamento") || ""}
                aoRegistrado={() => aposOperacao("Empréstimo registrado com sucesso.")} />
            : <Carregando mensagem="Consultando equipamentos disponíveis..." />}
        </Secao>
        <Secao titulo="Registrar devolução">
          {historico.dados
            ? <FormDevolucao abertos={abertos} aoRegistrada={() => aposOperacao("Devolução registrada com sucesso.")} />
            : !historico.erro && <Carregando mensagem="Consultando empréstimos em aberto..." />}
        </Secao>
      </div>
      <Secao titulo="Histórico de empréstimos">
        {historico.carregando && !historico.dados && <Carregando mensagem="Consultando empréstimos..." />}
        {historico.erro && <MensagemErro erro={historico.erro} aoTentarNovamente={historico.recarregar} />}
        {historico.dados && <TabelaEmprestimos emprestimos={historico.dados} />}
      </Secao>
    </>
  );
}
