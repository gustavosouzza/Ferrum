import Icone from "./Icone.jsx";

/**
 * Mensagem para listas sem registros. Com "titulo", vira um bloco centralizado
 * com ícone e, opcionalmente, uma ação (children).
 */
export default function EstadoVazio({ titulo, children, acao }) {
  if (!titulo) return <p className="estado-vazio">{children}</p>;
  return (
    <div className="estado-vazio-bloco">
      <span className="estado-vazio-icone"><Icone nome="caixa" tamanho={22} /></span>
      <p className="estado-vazio-titulo">{titulo}</p>
      {children && <p className="estado-vazio-texto">{children}</p>}
      {acao}
    </div>
  );
}
