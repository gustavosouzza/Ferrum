import { useEffect } from "react";

/**
 * Título da página com linha de contexto opcional (subtitulo), informações
 * extras abaixo do título (meta) e espaço para botões de ação à direita.
 * Também atualiza o título da aba do navegador.
 */
export default function CabecalhoPagina({ titulo, subtitulo, meta, children }) {
  useEffect(() => { document.title = `${titulo} — Ferrum`; }, [titulo]);

  return (
    <div className="page-head">
      <div className="page-head-texto">
        <h1>{titulo}</h1>
        {subtitulo && <p className="subtitulo">{subtitulo}</p>}
        {meta && <div className="page-meta">{meta}</div>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}
