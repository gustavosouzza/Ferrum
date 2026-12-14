import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icone from "../ui/Icone.jsx";
import StatusServidor from "./StatusServidor.jsx";

const hojeExtenso = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });

/**
 * Barra superior da área de conteúdo: pesquisa rápida (atalho "/"),
 * situação do servidor e data. A pesquisa abre a lista de equipamentos já filtrada.
 */
export default function Topbar() {
  const navigate = useNavigate();
  const campo = useRef(null);
  const [termo, setTermo] = useState("");

  // Atalho de teclado: "/" leva o foco à pesquisa, como em outros sistemas de gestão.
  useEffect(() => {
    function aoTeclar(evento) {
      const alvo = evento.target;
      const digitando = alvo.closest?.("input, textarea, select, [contenteditable='true']");
      if (evento.key === "/" && !digitando && !evento.ctrlKey && !evento.metaKey && !evento.altKey) {
        evento.preventDefault();
        campo.current?.focus();
      }
    }
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, []);

  function pesquisar(evento) {
    evento.preventDefault();
    const texto = termo.trim();
    navigate(texto ? `/equipamentos?busca=${encodeURIComponent(texto)}` : "/equipamentos");
    setTermo("");
    campo.current?.blur();
  }

  return (
    <header className="topbar">
      <Link className="topbar-marca" to="/" aria-label="Ferrum, visão geral">
        <span className="mark" aria-hidden="true" />
        <span aria-hidden="true">Ferrum</span>
      </Link>

      <form className="pesquisa-rapida" role="search" onSubmit={pesquisar}>
        <Icone nome="busca" tamanho={17} />
        <input
          ref={campo}
          type="search"
          aria-label="Pesquisa rápida"
          placeholder="Pesquisar por nome ou patrimônio"
          value={termo}
          onChange={(evento) => setTermo(evento.target.value)}
        />
        <kbd aria-hidden="true">/</kbd>
      </form>

      <div className="topbar-lado">
        <StatusServidor compacto />
        <p className="topbar-data">{hojeExtenso.format(new Date())}</p>
      </div>
    </header>
  );
}
