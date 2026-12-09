import Alerta from "./Alerta.jsx";

/** Erro de consulta com opção de tentar novamente. */
export default function MensagemErro({ erro, aoTentarNovamente }) {
  return (
    <div className="erro-consulta">
      <Alerta tipo="erro">{erro?.message || String(erro)}</Alerta>
      {aoTentarNovamente && (
        <button type="button" onClick={aoTentarNovamente}>Tentar novamente</button>
      )}
    </div>
  );
}
