/** Um indicador numérico do painel. Usado quatro vezes com dados diferentes. */
export default function CartaoIndicador({ icone, rotulo, valor }) {
  return (
    <div>
      <dt><i aria-hidden="true" className={`icon ${icone}`} />{rotulo}</dt>
      <dd>{valor ?? "—"}</dd>
    </div>
  );
}
