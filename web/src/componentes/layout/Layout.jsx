import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Topbar from "./Topbar.jsx";
import Notificacoes from "../ui/Notificacoes.jsx";

/** Estrutura comum a todas as páginas. A página da rota atual é desenhada no <Outlet />. */
export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <Topbar />
      <main className="wrap">
        <Outlet />
      </main>
      <footer><p>&copy; 2026 Ferrum</p></footer>
      <Notificacoes />
    </>
  );
}
