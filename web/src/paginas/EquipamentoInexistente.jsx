import { Link } from "react-router-dom";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import EstadoVazio from "../componentes/ui/EstadoVazio.jsx";

export default function EquipamentoInexistente() {
  return (
    <>
      <CabecalhoPagina titulo="Equipamento não encontrado" />
      <div className="cartao">
        <EstadoVazio titulo="Este equipamento não existe ou já foi excluído" acao={<Link className="button primary" to="/equipamentos">Ver equipamentos cadastrados</Link>}>
          Os itens excluídos saem do cadastro, mas continuam registrados nas movimentações.
        </EstadoVazio>
      </div>
    </>
  );
}
