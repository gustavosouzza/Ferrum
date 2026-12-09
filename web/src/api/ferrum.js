/**
 * Funções de acesso aos recursos da API própria (Etapas 06 e 07).
 * Os componentes chamam estas funções e não precisam conhecer URLs nem métodos HTTP.
 */
import { requisicao } from "./cliente.js";

export const api = {
  // Dashboard e categorias
  resumo: () => requisicao("dashboard"),
  categorias: () => requisicao("categorias"),

  // Equipamentos (CRUD completo)
  listarEquipamentos: (filtros) => requisicao("equipamentos", { params: filtros }),
  buscarEquipamento: (id) => requisicao(`equipamentos/${id}`),
  criarEquipamento: (dados) => requisicao("equipamentos", { method: "POST", dados }),
  editarEquipamento: (id, dados) => requisicao(`equipamentos/${id}`, { method: "PUT", dados }),
  excluirEquipamento: (id) => requisicao(`equipamentos/${id}`, { method: "DELETE" }),

  // Empréstimos
  listarEmprestimos: (filtros) => requisicao("emprestimos", { params: filtros }),
  registrarEmprestimo: (dados) => requisicao("emprestimos", { method: "POST", dados }),
  registrarDevolucao: (id, dados) => requisicao(`emprestimos/${id}/devolucao`, { method: "PATCH", dados }),

  // Manutenções
  listarManutencoes: (filtros) => requisicao("manutencoes", { params: filtros }),
  registrarManutencao: (dados) => requisicao("manutencoes", { method: "POST", dados }),
  concluirManutencao: (id, dados) => requisicao(`manutencoes/${id}/conclusao`, { method: "PATCH", dados })
};
