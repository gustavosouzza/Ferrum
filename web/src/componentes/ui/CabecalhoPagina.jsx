/** Título da página com espaço para botões de ação à direita. */
export default function CabecalhoPagina({ titulo, children }) {
  return (
    <div className="page-head">
      <h1>{titulo}</h1>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}
