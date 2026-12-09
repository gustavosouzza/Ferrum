// Uma etiqueta serve para as situações de equipamentos, empréstimos e manutenções.
const SITUACOES = {
  disponivel: ["disponivel", "Disponível"],
  emprestado: ["emprestado", "Emprestado"],
  manutencao: ["manutencao", "Em manutenção"],
  aberto: ["emprestado", "Em aberto"],
  devolvido: ["disponivel", "Devolvido"],
  "em-andamento": ["manutencao", "Em andamento"],
  concluida: ["disponivel", "Concluída"],
  atrasado: ["atraso", "Atrasado"]
};

export default function Etiqueta({ situacao }) {
  const [classe, rotulo] = SITUACOES[situacao] || ["", situacao];
  return <span className={`etiqueta etiqueta-${classe}`}>{rotulo}</span>;
}
