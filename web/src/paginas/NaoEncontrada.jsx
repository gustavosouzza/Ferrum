import { Link } from "react-router-dom";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import EstadoVazio from "../componentes/ui/EstadoVazio.jsx";

export default function NaoEncontrada() {
  return (
    <>
      <CabecalhoPagina titulo="Página não encontrada" />
      <div className="cartao">
        <EstadoVazio titulo="Este endereço não existe no Ferrum" acao={<Link className="button primary" to="/">Ir para a visão geral</Link>}>
          Confira o endereço digitado ou use o menu para navegar.
        </EstadoVazio>
      </div>
    </>
  );
}
