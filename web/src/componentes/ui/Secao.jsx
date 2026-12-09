import { useId } from "react";

/** Bloco de conteúdo com título. O id gerado liga o <section> ao seu <h2> para leitores de tela. */
export default function Secao({ titulo, acao, className, children }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id}>{titulo}</h2>
      {acao}
      {children}
    </section>
  );
}
