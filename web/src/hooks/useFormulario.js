import { useCallback, useState } from "react";

/**
 * Hook reutilizável para formulários controlados.
 * Mantém os valores dos campos, os erros por campo e o estado de envio.
 * enviar(acao) executa a operação; se a API recusar, os erros devolvidos
 * por ela aparecem junto aos campos correspondentes.
 */
export function useFormulario(valoresIniciais) {
  const [valores, setValores] = useState(valoresIniciais);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  const alterar = useCallback((evento) => {
    const { name, value } = evento.target;
    setValores((atuais) => ({ ...atuais, [name]: value }));
  }, []);

  const redefinir = useCallback((novos = valoresIniciais) => {
    setValores(novos);
    setErros({});
  }, []);

  async function enviar(acao) {
    setEnviando(true);
    setErros({});
    try {
      return await acao(valores);
    } catch (erro) {
      const { geral, ...porCampo } = erro.erros || {};
      const temCampos = Object.keys(porCampo).length > 0;
      setErros({ ...porCampo, geral: temCampos ? "Revise os campos destacados." : geral || erro.message });
      return undefined;
    } finally {
      setEnviando(false);
    }
  }

  return { valores, setValores, erros, enviando, alterar, enviar, redefinir };
}
