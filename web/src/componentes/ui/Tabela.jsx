import EstadoVazio from "./EstadoVazio.jsx";

/**
 * Tabela genérica usada em todas as listagens.
 * colunas: [{ titulo, render(linha) }]. No celular, o CSS transforma cada linha
 * em um cartão e usa o data-label como rótulo de cada valor.
 */
export default function Tabela({ legenda, colunas, linhas, classeLinha, vazio = "Nenhum registro encontrado." }) {
  if (linhas.length === 0) return <EstadoVazio>{vazio}</EstadoVazio>;
  return (
    <div className="table-responsive">
      <table>
        <caption>{legenda}</caption>
        <thead>
          <tr>
            {colunas.map((coluna) => <th key={coluna.titulo} scope="col">{coluna.titulo}</th>)}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr key={linha.id} className={classeLinha?.(linha)}>
              {colunas.map((coluna) => (
                <td key={coluna.titulo} data-label={coluna.titulo}>{coluna.render(linha)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
