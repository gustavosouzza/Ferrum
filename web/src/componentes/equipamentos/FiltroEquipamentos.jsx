import { useFerrum } from "../../estado/FerrumContext.jsx";
import Campo from "../ui/Campo.jsx";

export const FILTROS_VAZIOS = { busca: "", categoria: "", situacao: "" };

const ABAS = [
  { valor: "", rotulo: "Todos", contagem: "todos" },
  { valor: "disponivel", rotulo: "Disponíveis", contagem: "disponivel" },
  { valor: "emprestado", rotulo: "Emprestados", contagem: "emprestado" },
  { valor: "manutencao", rotulo: "Em manutenção", contagem: "manutencao" }
];

/**
 * Filtro controlado pelo componente pai: recebe os filtros por props e
 * comunica cada alteração com aoAlterar. O pai decide o que fazer com eles.
 * A situação é escolhida por abas, com a quantidade de itens em cada uma.
 */
export default function FiltroEquipamentos({ filtros, aoAlterar, contagens }) {
  const { categorias } = useFerrum();
  const alterar = (evento) => aoAlterar({ ...filtros, [evento.target.name]: evento.target.value });

  return (
    <div className="filtros">
      <div className="abas" role="group" aria-label="Filtrar por situação">
        {ABAS.map((aba) => (
          <button
            key={aba.contagem}
            type="button"
            className="aba"
            aria-pressed={filtros.situacao === aba.valor}
            onClick={() => aoAlterar({ ...filtros, situacao: aba.valor })}
          >
            {aba.rotulo}
            {contagens && <span className="aba-contagem">{contagens[aba.contagem]}</span>}
          </button>
        ))}
      </div>
      <form id="form-filtro-equipamentos" role="search" onSubmit={(e) => e.preventDefault()}>
        <Campo rotulo="Buscar" nome="busca" tipo="search" valor={filtros.busca} aoAlterar={alterar} placeholder="Nome ou patrimônio" />
        <Campo rotulo="Categoria" nome="categoria" tipo="select" vazio="Todas as categorias" opcoes={categorias} valor={filtros.categoria} aoAlterar={alterar} />
        <p>
          <button type="button" onClick={() => aoAlterar(FILTROS_VAZIOS)}>Limpar filtros</button>
        </p>
      </form>
    </div>
  );
}
