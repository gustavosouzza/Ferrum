import { useId } from "react";

/**
 * Campo de formulário reutilizável: rótulo, controle e mensagem de erro.
 * tipo pode ser "text", "date", "textarea" ou "select" (com a lista em opcoes).
 */
export default function Campo({ rotulo, nome, valor, aoAlterar, erro, dica, tipo = "text", opcoes, vazio, largo = false, ...resto }) {
  const id = useId();
  const idErro = `${id}-erro`;
  const idDica = `${id}-dica`;
  const descritores = [erro && idErro, dica && idDica].filter(Boolean).join(" ") || undefined;
  const propsComuns = {
    id, name: nome, value: valor ?? "", onChange: aoAlterar,
    "aria-invalid": erro ? true : undefined,
    "aria-describedby": descritores,
    className: erro ? "invalido" : undefined,
    ...resto
  };

  let controle;
  if (tipo === "textarea") controle = <textarea rows={3} {...propsComuns} />;
  else if (tipo === "select") {
    controle = (
      <select {...propsComuns}>
        {vazio !== undefined && <option value="">{vazio}</option>}
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>{opcao.rotulo}</option>
        ))}
      </select>
    );
  } else controle = <input type={tipo} {...propsComuns} />;

  return (
    <p className={tipo === "textarea" || largo ? "campo-largo" : undefined}>
      <label htmlFor={id}>{rotulo}</label>
      {controle}
      {erro && <small className="erro-campo" id={idErro}>{erro}</small>}
      {dica && <small className="dica-campo" id={idDica}>{dica}</small>}
    </p>
  );
}
