import { useCallback, useEffect, useState } from "react";

/**
 * Hook reutilizável para consultas à API.
 * Recebe uma função que devolve uma Promise e controla os estados
 * de carregamento, sucesso (dados) e erro. recarregar() repete a consulta,
 * o que é usado depois de cada operação que altera dados.
 */
export function useConsulta(consultar, dependencias = []) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true; // evita atualizar um componente que já saiu da tela
    setEstado((anterior) => ({ ...anterior, carregando: true, erro: null }));
    consultar()
      .then((dados) => ativo && setEstado({ dados, carregando: false, erro: null }))
      .catch((erro) => ativo && setEstado({ dados: null, carregando: false, erro }));
    return () => { ativo = false; };
  }, [...dependencias, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  return { ...estado, recarregar };
}
