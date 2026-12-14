import Icone from "../ui/Icone.jsx";

/**
 * Indicador numérico (stat tile): rótulo, valor e uma linha de contexto.
 * "serie" liga o ícone à cor da mesma situação nos gráficos.
 * "alerta" marca o contexto como crítico, sempre com ícone e texto.
 */
export default function CartaoIndicador({ icone, rotulo, valor, detalhe, serie, alerta = false }) {
  return (
    <div className={serie ? `indicador indicador-${serie}` : "indicador"}>
      <dt>
        <span className="indicador-icone"><i aria-hidden="true" className={`icon ${icone}`} /></span>
        {rotulo}
      </dt>
      <dd>
        <span className="indicador-valor">{valor ?? "—"}</span>
        {detalhe && (
          <span className={alerta ? "indicador-detalhe indicador-alerta" : "indicador-detalhe"}>
            {alerta && <Icone nome="alerta" tamanho={14} />}
            {detalhe}
          </span>
        )}
      </dd>
    </div>
  );
}
