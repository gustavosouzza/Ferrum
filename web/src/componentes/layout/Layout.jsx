import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import Notificacoes from "../ui/Notificacoes.jsx";

/**
 * Estrutura comum a todas as páginas: navegação lateral, barra superior
 * e a área de conteúdo, onde a página da rota atual é desenhada no <Outlet />.
 */
export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="app">
      <a className="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>
      <Sidebar />
      <div className="app-corpo">
        <Topbar />
        <main id="conteudo" className="conteudo" tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="rodape"><p>&copy; 2026 Ferrum. Controle de ferramentas e equipamentos.</p></footer>
      </div>
      <Notificacoes />
    </div>
  );
}
