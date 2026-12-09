import { Link, NavLink } from "react-router-dom";

const LINKS = [
  { para: "/", rotulo: "Visão geral", icone: "i-grid-1x2" },
  { para: "/equipamentos", rotulo: "Equipamentos", icone: "i-boxes" },
  { para: "/emprestimos", rotulo: "Empréstimos", icone: "i-arrow-left-right" },
  { para: "/manutencoes", rotulo: "Manutenções", icone: "i-tools" }
];

/** Cabeçalho com a navegação. O NavLink marca a página atual com aria-current="page". */
export default function Topbar() {
  return (
    <header className="topbar">
      <div className="wrap navbar">
        <Link className="wordmark" to="/" aria-label="Ferrum, página inicial">
          <span className="mark" aria-hidden="true" />Ferrum
        </Link>
        <nav aria-label="Navegação principal">
          {LINKS.map((link) => (
            <NavLink key={link.para} to={link.para} end={link.para === "/"}>
              <i aria-hidden="true" className={`icon ${link.icone}`} />
              {link.rotulo}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
