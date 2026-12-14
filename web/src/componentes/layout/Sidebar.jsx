import { Link, NavLink } from "react-router-dom";
import StatusServidor from "./StatusServidor.jsx";

export const LINKS = [
  { para: "/", rotulo: "Visão geral", icone: "i-grid-1x2" },
  { para: "/equipamentos", rotulo: "Equipamentos", icone: "i-boxes" },
  { para: "/emprestimos", rotulo: "Empréstimos", icone: "i-arrow-left-right" },
  { para: "/manutencoes", rotulo: "Manutenções", icone: "i-tools" }
];

/**
 * Navegação principal. No computador é uma barra lateral fixa; no tablet vira
 * uma faixa só com ícones; no celular, o CSS a transforma em barra inferior.
 * O NavLink marca a página atual com aria-current="page".
 */
export default function Sidebar() {
  return (
    <aside className="sidebar">
      <Link className="sidebar-marca" to="/" aria-label="Ferrum, visão geral">
        <span className="mark" aria-hidden="true" />
        <span className="sidebar-nome" aria-hidden="true">
          Ferrum
          <small>Gestão de equipamentos</small>
        </span>
      </Link>

      <nav aria-label="Navegação principal">
        {LINKS.map((link) => (
          <NavLink key={link.para} to={link.para} end={link.para === "/"} title={link.rotulo}>
            <i aria-hidden="true" className={`icon ${link.icone}`} />
            <span className="sidebar-rotulo">{link.rotulo}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-rodape">
        <StatusServidor />
        <p className="sidebar-versao">Ferrum 1.0</p>
      </div>
    </aside>
  );
}
