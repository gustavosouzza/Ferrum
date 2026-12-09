import { Link } from "react-router-dom";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";

export default function NaoEncontrada() {
  return (
    <>
      <CabecalhoPagina titulo="Página não encontrada" />
      <p>O endereço acessado não existe no Ferrum.</p>
      <p><Link className="button" to="/">Ir para a visão geral</Link></p>
    </>
  );
}
