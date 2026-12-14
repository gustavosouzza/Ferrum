import Icone from "./Icone.jsx";

// Uma etiqueta serve para as situações de equipamentos, empréstimos e manutenções.
// A cor do ponto é a mesma da série nos gráficos; o texto sempre diz a situação.
const SITUACOES = {
  disponivel: ["disponivel", "Disponível"],
  emprestado: ["emprestado", "Emprestado"],
  manutencao: ["manutencao", "Em manutenção"],
  aberto: ["emprestado", "Em aberto"],
  devolvido: ["neutro", "Devolvido"],
  "em-andamento": ["manutencao", "Em andamento"],
  concluida: ["neutro", "Concluída"],
  atrasado: ["atraso", "Atrasado"]
};

export default function Etiqueta({ situacao, texto }) {
  const [classe, rotulo] = SITUACOES[situacao] || ["neutro", situacao];
  return (
    <span className={`etiqueta etiqueta-${classe}`}>
      {classe === "atraso" ? <Icone nome="alerta" tamanho={13} /> : <span className="etiqueta-ponto" aria-hidden="true" />}
      {texto || rotulo}
    </span>
  );
}
