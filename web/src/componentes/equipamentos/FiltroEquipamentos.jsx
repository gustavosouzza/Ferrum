import { useFerrum } from "../../estado/FerrumContext.jsx";
import { SITUACOES_EQUIPAMENTO } from "../../util/formatacao.js";
import Campo from "../ui/Campo.jsx";

export const FILTROS_VAZIOS = { busca: "", categoria: "", situacao: "" };

const OPCOES_SITUACAO = Object.entries(SITUACOES_EQUIPAMENTO).map(([valor, rotulo]) => ({ valor, rotulo }));

/**
 * Filtro controlado pelo componente pai: recebe os filtros por props e
 * comunica cada alteração com aoAlterar. O pai decide o que fazer com eles.
 */
export default function FiltroEquipamentos({ filtros, aoAlterar }) {
  const { categorias } = useFerrum();
  const alterar = (evento) => aoAlterar({ ...filtros, [evento.target.name]: evento.target.value });

  return (
    <form id="form-filtro-equipamentos" role="search" onSubmit={(e) => e.preventDefault()}>
      <Campo rotulo="Buscar" nome="busca" tipo="search" valor={filtros.busca} aoAlterar={alterar} placeholder="Nome ou patrimônio" />
      <Campo rotulo="Categoria" nome="categoria" tipo="select" vazio="Todas" opcoes={categorias} valor={filtros.categoria} aoAlterar={alterar} />
      <Campo rotulo="Situação" nome="situacao" tipo="select" vazio="Todas" opcoes={OPCOES_SITUACAO} valor={filtros.situacao} aoAlterar={alterar} />
      <p>
        <button type="button" onClick={() => aoAlterar(FILTROS_VAZIOS)}>Limpar filtros</button>
      </p>
    </form>
  );
}
