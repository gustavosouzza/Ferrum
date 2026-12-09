/** Mensagem de sucesso ou erro. Erros usam role="alert" para serem anunciados imediatamente. */
export default function Alerta({ tipo = "sucesso", children }) {
  if (!children) return null;
  return (
    <p className={`alerta alerta-${tipo}`} role={tipo === "erro" ? "alert" : "status"}>
      {children}
    </p>
  );
}
