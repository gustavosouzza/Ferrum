/**
 * Reducer do estado global. É uma função pura: recebe o estado atual e uma ação
 * e devolve o próximo estado, sem alterar o anterior. Toda mudança no estado
 * compartilhado acontece por aqui, o que torna o fluxo fácil de acompanhar.
 */

export const estadoInicial = {
  equipamentos: [],
  status: "ocioso", // ocioso | carregando | pronto | erro
  erro: null,
  categorias: [],
  notificacoes: []
};

export function ferrumReducer(estado, acao) {
  switch (acao.type) {
    case "equipamentos/carregando":
      return { ...estado, status: "carregando", erro: null };
    case "equipamentos/carregados":
      return { ...estado, status: "pronto", equipamentos: acao.lista };
    case "equipamentos/erro":
      return { ...estado, status: "erro", erro: acao.mensagem };

    // Após um CRUD bem-sucedido, a lista é atualizada sem nova consulta.
    case "equipamentos/adicionado":
      return { ...estado, equipamentos: [...estado.equipamentos, acao.equipamento] };
    case "equipamentos/atualizado":
      return {
        ...estado,
        equipamentos: estado.equipamentos.map((e) => (e.id === acao.equipamento.id ? acao.equipamento : e))
      };
    case "equipamentos/removido":
      return { ...estado, equipamentos: estado.equipamentos.filter((e) => e.id !== acao.id) };

    case "categorias/carregadas":
      return { ...estado, categorias: acao.lista };

    case "notificacao/adicionada":
      return { ...estado, notificacoes: [...estado.notificacoes, acao.notificacao] };
    case "notificacao/removida":
      return { ...estado, notificacoes: estado.notificacoes.filter((n) => n.id !== acao.id) };

    default:
      throw new Error(`Ação desconhecida: ${acao.type}`);
  }
}
