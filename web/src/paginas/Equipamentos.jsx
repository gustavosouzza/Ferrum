import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useFerrum } from "../estado/FerrumContext.jsx";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import EstadoVazio from "../componentes/ui/EstadoVazio.jsx";
import FiltroEquipamentos, { FILTROS_VAZIOS } from "../componentes/equipamentos/FiltroEquipamentos.jsx";
import TabelaEquipamentos from "../componentes/equipamentos/TabelaEquipamentos.jsx";

/** Passo "consultar" da jornada: lista do estado global com filtros locais. */
export default function Equipamentos() {
  const { equipamentos, status, erro, carregarEquipamentos } = useFerrum();
  const [params] = useSearchParams();
  const [filtros, setFiltros] = useState({ ...FILTROS_VAZIOS, busca: params.get("busca") || "" });

  // Consulta a API ao abrir a tela para mostrar dados atualizados.
  useEffect(() => { carregarEquipamentos(); }, [carregarEquipamentos]);

  // A pesquisa rápida da barra superior chega pelo endereço (?busca=...).
  useEffect(() => {
    const busca = params.get("busca");
    if (busca !== null) setFiltros((atuais) => ({ ...atuais, busca }));
  }, [params]);

  // Contagem por situação para as abas, calculada a partir do estado global.
  const contagens = useMemo(() => {
    const c = { todos: equipamentos.length, disponivel: 0, emprestado: 0, manutencao: 0 };
    for (const e of equipamentos) c[e.situacao] += 1;
    return c;
  }, [equipamentos]);

  // Estado derivado: a lista filtrada é calculada a partir do estado, não armazenada.
  const filtrados = useMemo(() => {
    const busca = filtros.busca.trim().toLowerCase();
    return equipamentos.filter((e) =>
      (!filtros.categoria || e.categoria === filtros.categoria) &&
      (!filtros.situacao || e.situacao === filtros.situacao) &&
      (!busca || e.nome.toLowerCase().includes(busca) || e.identificacao.toLowerCase().includes(busca))
    );
  }, [equipamentos, filtros]);

  const carregandoPrimeiraVez = status === "carregando" && equipamentos.length === 0;
  const temFiltro = filtros.busca || filtros.categoria || filtros.situacao;

  return (
    <>
      <CabecalhoPagina titulo="Equipamentos" subtitulo="Cadastro, patrimônio e situação de cada item do parque.">
        <Link className="button primary" to="/equipamentos/novo"><i aria-hidden="true" className="icon i-plus-lg" />Novo equipamento</Link>
      </CabecalhoPagina>

      <Secao titulo="Equipamentos cadastrados" className="cartao-lista">
        <div className="barra-lista">
          <FiltroEquipamentos filtros={filtros} aoAlterar={setFiltros} contagens={contagens} />
          {status !== "erro" && !carregandoPrimeiraVez &&
            <p className="contagem" aria-live="polite">{filtrados.length} de {equipamentos.length}</p>}
        </div>
        {carregandoPrimeiraVez && <Carregando mensagem="Consultando equipamentos..." />}
        {status === "erro" && <MensagemErro erro={erro} aoTentarNovamente={carregarEquipamentos} />}
        {status !== "erro" && !carregandoPrimeiraVez && (
          filtrados.length > 0
            ? <TabelaEquipamentos equipamentos={filtrados} />
            : (
              <EstadoVazio
                titulo={temFiltro ? "Nenhum equipamento encontrado" : "Nenhum equipamento cadastrado"}
                acao={temFiltro
                  ? <button type="button" onClick={() => setFiltros(FILTROS_VAZIOS)}>Mostrar todos</button>
                  : <Link className="button primary" to="/equipamentos/novo">Cadastrar o primeiro equipamento</Link>}
              >
                {temFiltro ? "Nenhum item corresponde aos filtros selecionados." : "Os equipamentos cadastrados aparecem aqui."}
              </EstadoVazio>
            )
        )}
      </Secao>
    </>
  );
}
