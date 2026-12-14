import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { FerrumProvider } from "./estado/FerrumContext.jsx";
import App from "./App.jsx";
import "./estilos/assets.css";
import "./estilos/style.css";
import "./estilos/app.css";
import "./estilos/graficos.css";

// Ponto de entrada: o roteador e o estado global envolvem toda a aplicação,
// então qualquer componente pode navegar e acessar o estado compartilhado.
createRoot(document.getElementById("raiz")).render(
  <StrictMode>
    <BrowserRouter>
      <FerrumProvider>
        <App />
      </FerrumProvider>
    </BrowserRouter>
  </StrictMode>
);
