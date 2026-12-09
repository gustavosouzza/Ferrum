import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import FormManutencao from "../componentes/manutencoes/FormManutencao.jsx";
import FormConclusao from "../componentes/manutencoes/FormConclusao.jsx";
import TabelaManutencoes from "../componentes/manutencoes/TabelaManutencoes.jsx";

export default function Manutencoes() {
  const [params] = useSearchParams();
  const { equipamentos, status, carregarEquipamentos, notificar } = useFerrum();
  const historico = useConsulta(() => api.listarManutencoes(), []);

  useEffect(() => { carregarEquipamentos(); }, [carregarEquipamentos]);

  const disponiveis = equipamentos.filter((e) => e.situacao === "disponivel");
  const abertas = (historico.dados || []).filter((m) => m.situacao === "em-andamento");
  const equipamentosProntos = status === "pronto" || equipamentos.length > 0;

  function aposOperacao(mensagem) {
    notificar(mensagem);
    historico.recarregar();
    carregarEquipamentos();
  }

  return (
    <>
      <CabecalhoPagina titulo="Manutenções" />
      <div className="form-columns">
        <Secao titulo="Registrar manutenção">
          {equipamentosProntos
            ? <FormManutencao equipamentos={disponiveis} equipamentoInicial={params.get("equipamento") || ""}
                aoRegistrada={() => aposOperacao("Manutenção registrada com sucesso.")} />
            : <Carregando mensagem="Consultando equipamentos..." />}
        </Secao>
        <Secao titulo="Concluir manutenção">
          {historico.dados
            ? <FormConclusao abertas={abertas} aoConcluida={() => aposOperacao("Manutenção concluída com sucesso.")} />
            : !historico.erro && <Carregando mensagem="Consultando manutenções em andamento..." />}
        </Secao>
      </div>
      <Secao titulo="Histórico de manutenções">
        {historico.carregando && !historico.dados && <Carregando mensagem="Consultando manutenções..." />}
        {historico.erro && <MensagemErro erro={historico.erro} aoTentarNovamente={historico.recarregar} />}
        {historico.dados && <TabelaManutencoes manutencoes={historico.dados} />}
      </Secao>
    </>
  );
}
