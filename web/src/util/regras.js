/**
 * Mesma regra de exclusão aplicada pela API (server/dominio.js).
 * A interface usa esta função só para desabilitar o botão e explicar o motivo;
 * quem decide de fato é o servidor.
 */
export function motivoBloqueioExclusao(equipamento) {
  if (equipamento.situacao === "emprestado") return "Está emprestado.";
  if (equipamento.situacao === "manutencao") return "Está em manutenção.";
  if (equipamento.possuiHistorico) return "Possui histórico de empréstimos ou manutenções.";
  return null;
}
