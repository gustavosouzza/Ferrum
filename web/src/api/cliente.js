/**
 * Cliente HTTP único da aplicação. Todas as chamadas à API do Ferrum passam por aqui,
 * então o tratamento de erros é o mesmo em todas as telas.
 */

export class ErroApi extends Error {
  constructor(status, mensagem, erros = {}) {
    super(mensagem);
    this.status = status;
    this.erros = erros; // erros por campo devolvidos pela API, ex.: { nome: "Informe o nome..." }
  }
}

export async function requisicao(caminho, { method = "GET", dados, params } = {}) {
  const consulta = params ? "?" + new URLSearchParams(semVazios(params)) : "";
  let resposta;
  try {
    resposta = await fetch("/api/" + caminho + consulta, {
      method,
      headers: dados ? { "Content-Type": "application/json" } : undefined,
      body: dados ? JSON.stringify(dados) : undefined
    });
  } catch {
    // fetch só rejeita quando não há resposta (servidor desligado, rede fora do ar).
    throw new ErroApi(0, "Não foi possível conectar ao servidor. Verifique se a API está em execução.");
  }

  if (resposta.status === 204) return null;

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const mensagem = corpo?.mensagem || `Falha na comunicação com o servidor (HTTP ${resposta.status}).`;
    throw new ErroApi(resposta.status, mensagem, corpo?.erros || {});
  }
  return corpo;
}

function semVazios(params) {
  return Object.fromEntries(Object.entries(params).filter(([, valor]) => valor !== "" && valor != null));
}
