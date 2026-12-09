// Valores do domínio usados pela API. Antes ficavam em client/js/formatacao.js;
// a partir da Etapa 08 o servidor não depende mais de arquivos da interface.

export const CATEGORIAS = {
  "ferramenta-manual": "Ferramenta manual",
  "ferramenta-eletrica": "Ferramenta elétrica",
  "equipamento-medicao": "Equipamento de medição",
  "equipamento-seguranca": "Equipamento de segurança"
};

export const SITUACOES_EQUIPAMENTO = {
  disponivel: "Disponível",
  emprestado: "Emprestado",
  manutencao: "Em manutenção"
};

export function hojeISO() {
  const d = new Date();
  const dois = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}
