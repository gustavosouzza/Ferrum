import { useFerrum } from "../../estado/FerrumContext.jsx";

/** Avisos temporários exibidos após as operações (lidos do estado global). */
export default function Notificacoes() {
  const { notificacoes, removerNotificacao } = useFerrum();
  return (
    <div className="notificacoes" aria-live="polite">
      {notificacoes.map((n) => (
        <div key={n.id} className={`notificacao alerta-${n.tipo}`} role={n.tipo === "erro" ? "alert" : "status"}>
          <span>{n.mensagem}</span>
          <button type="button" className="fechar" onClick={() => removerNotificacao(n.id)} aria-label="Fechar aviso">×</button>
        </div>
      ))}
    </div>
  );
}
