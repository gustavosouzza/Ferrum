/** Indicador de carregamento anunciado por leitores de tela (role="status"). */
export default function Carregando({ mensagem = "Carregando dados..." }) {
  return (
    <p className="alerta carregando" role="status">
      <span className="spinner" aria-hidden="true" />
      {mensagem}
    </p>
  );
}
