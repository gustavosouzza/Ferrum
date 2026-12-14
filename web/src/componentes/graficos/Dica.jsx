import { useCallback, useRef, useState } from "react";

/**
 * Dica (tooltip) dos gráficos. Mostra o mesmo conteúdo no foco do teclado e ao
 * passar o mouse. O valor vem primeiro, em destaque; o nome da série depois.
 * Fica oculta para leitores de tela: o elemento focado já tem um rótulo completo.
 */
export function useDica() {
  const ref = useRef(null);
  const [dica, setDica] = useState(null);

  const mostrar = useCallback((evento, conteudo) => {
    const caixa = ref.current?.getBoundingClientRect();
    if (!caixa) return;
    let x;
    let y;
    if (evento.type === "focus") {
      const alvo = evento.currentTarget.getBoundingClientRect();
      x = alvo.left + alvo.width / 2 - caixa.left;
      y = alvo.top - caixa.top;
    } else {
      x = evento.clientX - caixa.left;
      y = evento.clientY - caixa.top;
    }
    const margem = Math.min(100, caixa.width / 2);
    x = Math.min(Math.max(x, margem), caixa.width - margem);
    setDica({ ...conteudo, x, y });
  }, []);

  const esconder = useCallback(() => setDica(null), []);
  return { ref, dica, mostrar, esconder };
}

export default function Dica({ dica }) {
  if (!dica) return null;
  return (
    <div className="dica-grafico" style={{ left: dica.x, top: dica.y }} aria-hidden="true">
      {dica.titulo && <p className="dica-titulo">{dica.titulo}</p>}
      <ul>
        {dica.linhas.map((linha) => (
          <li key={linha.nome}>
            <span className="dica-chave" style={{ background: linha.cor }} />
            <strong>{linha.valor}</strong>
            <span>{linha.nome}</span>
          </li>
        ))}
      </ul>
      {dica.rodape && <p className="dica-rodape">{dica.rodape}</p>}
    </div>
  );
}
