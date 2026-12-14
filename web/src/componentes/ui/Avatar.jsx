/** Iniciais do responsável ao lado do nome, como nos sistemas de gestão de equipes. */
export function iniciais(nome = "") {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

export default function Avatar({ nome }) {
  return (
    <span className="pessoa">
      <span className="avatar" aria-hidden="true">{iniciais(nome)}</span>
      <span>{nome}</span>
    </span>
  );
}
