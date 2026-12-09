import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import { api } from "../api/ferrum.js";
import { estadoInicial, ferrumReducer } from "./reducer.js";

/**
 * Estado global do Ferrum.
 * Guarda o que várias telas usam ao mesmo tempo: a lista de equipamentos,
 * as categorias e as notificações. Cada tela continua com seu estado local
 * (campos de formulário, filtros, carregamentos específicos).
 */
const FerrumContext = createContext(null);

export function FerrumProvider({ children }) {
  const [estado, dispatch] = useReducer(ferrumReducer, estadoInicial);
  const proximoId = useRef(1);

  const notificar = useCallback((mensagem, tipo = "sucesso") => {
    const id = proximoId.current++;
    dispatch({ type: "notificacao/adicionada", notificacao: { id, mensagem, tipo } });
    setTimeout(() => dispatch({ type: "notificacao/removida", id }), tipo === "erro" ? 7000 : 4000);
  }, []);

  const removerNotificacao = useCallback((id) => dispatch({ type: "notificacao/removida", id }), []);

  const carregarEquipamentos = useCallback(async () => {
    dispatch({ type: "equipamentos/carregando" });
    try {
      dispatch({ type: "equipamentos/carregados", lista: await api.listarEquipamentos() });
    } catch (erro) {
      dispatch({ type: "equipamentos/erro", mensagem: erro.message });
    }
  }, []);

  // As operações de escrita chamam a API e, se ela confirmar, atualizam o estado.
  // Erros de validação são relançados para o formulário exibir junto aos campos.
  const criarEquipamento = useCallback(async (dados) => {
    const equipamento = await api.criarEquipamento(dados);
    dispatch({ type: "equipamentos/adicionado", equipamento });
    return equipamento;
  }, []);

  const atualizarEquipamento = useCallback(async (id, dados) => {
    const equipamento = await api.editarEquipamento(id, dados);
    dispatch({ type: "equipamentos/atualizado", equipamento });
    return equipamento;
  }, []);

  const excluirEquipamento = useCallback(async (id) => {
    await api.excluirEquipamento(id);
    dispatch({ type: "equipamentos/removido", id });
  }, []);

  useEffect(() => {
    carregarEquipamentos();
    api.categorias()
      .then((lista) => dispatch({ type: "categorias/carregadas", lista }))
      .catch(() => notificar("Não foi possível carregar as categorias.", "erro"));
  }, [carregarEquipamentos, notificar]);

  const valor = useMemo(() => ({
    ...estado,
    carregarEquipamentos, criarEquipamento, atualizarEquipamento, excluirEquipamento,
    notificar, removerNotificacao,
    nomeCategoria: (valor) => estado.categorias.find((c) => c.valor === valor)?.rotulo || valor
  }), [estado, carregarEquipamentos, criarEquipamento, atualizarEquipamento, excluirEquipamento, notificar, removerNotificacao]);

  return <FerrumContext.Provider value={valor}>{children}</FerrumContext.Provider>;
}

// Hook usado pelos componentes para ler o estado e chamar as ações.
export function useFerrum() {
  const contexto = useContext(FerrumContext);
  if (!contexto) throw new Error("useFerrum deve ser usado dentro de <FerrumProvider>.");
  return contexto;
}
