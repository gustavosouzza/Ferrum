import { Link } from "react-router-dom";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Alerta from "../componentes/ui/Alerta.jsx";

export default function EquipamentoInexistente() {
  return (
    <>
      <CabecalhoPagina titulo="Equipamento não encontrado" />
      <Alerta tipo="erro">Este equipamento não existe ou já foi excluído.</Alerta>
      <p><Link className="button" to="/equipamentos">Ver equipamentos cadastrados</Link></p>
    </>
  );
}
