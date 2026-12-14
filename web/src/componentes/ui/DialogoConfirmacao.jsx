import { useEffect, useId, useRef } from "react";
import Icone from "./Icone.jsx";

/**
 * Janela de confirmação baseada no elemento <dialog> nativo,
 * que já prende o foco e fecha com a tecla Esc.
 */
export default function DialogoConfirmacao({ aberto, titulo, children, rotuloConfirmar, processando, aoConfirmar, aoCancelar }) {
  const ref = useRef(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      className="dialogo"
      aria-labelledby={idTitulo}
      onCancel={(evento) => { evento.preventDefault(); if (!processando) aoCancelar(); }}
    >
      <span className="dialogo-icone"><Icone nome="alerta" tamanho={20} /></span>
      <h2 id={idTitulo}>{titulo}</h2>
      <div className="dialogo-corpo">{children}</div>
      <p className="dialogo-acoes">
        <button type="button" onClick={aoCancelar} disabled={processando}>Cancelar</button>
        <button type="button" className="perigo" onClick={aoConfirmar} disabled={processando}>
          {processando ? "Excluindo..." : rotuloConfirmar}
        </button>
      </p>
    </dialog>
  );
}
