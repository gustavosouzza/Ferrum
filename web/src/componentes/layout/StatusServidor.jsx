import { useFerrum } from "../../estado/FerrumContext.jsx";

/**
 * Indica se a última consulta à API funcionou. Usa o estado global:
 * a lista de equipamentos é carregada em todas as telas.
 */
export default function StatusServidor({ compacto = false }) {
  const { status, equipamentos } = useFerrum();
  const situacao =
    status === "erro" ? "offline" :
    status === "pronto" || equipamentos.length > 0 ? "online" : "conectando";
  const texto = {
    online: "Servidor conectado",
    offline: "Servidor indisponível",
    conectando: "Conectando ao servidor"
  }[situacao];

  return (
    <p className={`status-servidor status-${situacao}${compacto ? " compacto" : ""}`} role="status">
      <span className="status-ponto" aria-hidden="true" />
      <span className={compacto ? "visualmente-oculto" : undefined}>{texto}</span>
    </p>
  );
}
