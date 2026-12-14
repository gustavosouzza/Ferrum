import { useFerrum } from "../../estado/FerrumContext.jsx";
import Icone from "./Icone.jsx";

/** Avisos temporários exibidos após as operações (lidos do estado global). */
export default function Notificacoes() {
  const { notificacoes, removerNotificacao } = useFerrum();
  return (
    <div className="notificacoes" aria-live="polite">
      {notificacoes.map((n) => (
        <div key={n.id} className={`notificacao notificacao-${n.tipo}`} role={n.tipo === "erro" ? "alert" : "status"}>
          <Icone nome={n.tipo === "erro" ? "alerta" : "confirmado"} tamanho={18} className="notificacao-icone" />
          <span>{n.mensagem}</span>
          <button type="button" className="fechar" onClick={() => removerNotificacao(n.id)} aria-label="Fechar aviso">
            <Icone nome="fechar" tamanho={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
