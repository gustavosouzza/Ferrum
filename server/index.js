import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, join, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { resolver, ErroHttp } from "./api.js";
import { iniciar, executar, descricaoBanco, explicarErroDeConexao } from "./repositorio.js";

// A partir da Etapa 08 a interface é a aplicação React compilada (npm run build).
const publico = fileURLToPath(new URL("../web/dist", import.meta.url));
const tipos = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".txt": "text/plain", ".woff2": "font/woff2"
};

async function arquivoEstatico(pathname) {
  let caminho = resolve(publico, "." + pathname);
  const dentro = caminho.startsWith(publico + sep);
  if (!dentro || !tipos[extname(caminho)]) {
    // Endereços sem extensão (/equipamentos/9, /emprestimos) são rotas do React Router:
    // o servidor devolve index.html e o roteador do navegador escolhe a tela.
    if (extname(pathname) !== "") throw new ErroHttp(404, "Página não encontrada.");
    caminho = join(publico, "index.html");
  }
  try {
    return { caminho, conteudo: await readFile(caminho) };
  } catch (erro) {
    if (erro.code === "ENOENT" && caminho === join(publico, "index.html")) {
      throw new ErroHttp(503, "Interface não compilada. Execute npm install e npm run build.");
    }
    throw erro;
  }
}

async function corpo(req) {
  if (req.headers["content-type"]?.split(";")[0].trim() !== "application/json") {
    throw new ErroHttp(415, "Use Content-Type application/json.");
  }
  const partes = [];
  let tamanho = 0;
  for await (const parte of req) {
    tamanho += parte.length;
    if (tamanho > 65536) throw new ErroHttp(413, "Corpo da requisição muito grande.");
    partes.push(parte);
  }
  try { return JSON.parse(Buffer.concat(partes).toString()); }
  catch { throw new ErroHttp(400, "JSON inválido."); }
}

const servidor = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) {
      const precisaCorpo = ["POST", "PUT", "PATCH"].includes(req.method);
      // Confere rota e método antes de ler o corpo: rota inexistente responde 404
      // e método não suportado responde 405, mesmo sem corpo JSON.
      resolver(req.method, url, precisaCorpo ? {} : undefined);
      const dados = precisaCorpo ? await corpo(req) : undefined;
      const acao = resolver(req.method, url, dados);
      const resultado = await executar(req.method !== "GET", acao);
      const status = req.method === "POST" ? 201 : req.method === "DELETE" ? 204 : 200;
      if (status === 201 && url.pathname.replace(/\/$/, "") === "/api/equipamentos") {
        res.setHeader("Location", "/api/equipamentos/" + resultado.id);
      }
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(resultado));
      return;
    }
    if (!["GET", "HEAD"].includes(req.method)) throw new ErroHttp(405, "Método não permitido.");
    const { caminho, conteudo } = await arquivoEstatico(url.pathname);
    const cache = url.pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache";
    const tipo = tipos[extname(caminho)];
    const texto = /^text\/|json|svg/.test(tipo);
    res.writeHead(200, { "Content-Type": texto ? tipo + "; charset=utf-8" : tipo, "Cache-Control": cache });
    res.end(req.method === "HEAD" ? undefined : conteudo);
  } catch (erro) {
    const status = erro.status || (erro.code === "ENOENT" ? 404 : 500);
    if (status === 500) console.error(erro);
    const mensagem = erro.status ? erro.message : status === 404 ? "Página não encontrada." : "Falha interna ao processar a operação.";
    if (erro.allow) res.setHeader("Allow", erro.allow);
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: false, mensagem, erros: erro.erros || { geral: mensagem } }));
  }
});
// Conecta ao PostgreSQL (e cria banco e tabelas na primeira vez) antes de aceitar requisições.
try {
  await iniciar();
} catch (erro) {
  console.error(explicarErroDeConexao(erro));
  process.exit(1);
}
const porta = Number(process.env.PORT || 3000);
servidor.listen(porta, "127.0.0.1", () => {
  console.log("Banco de dados: PostgreSQL em " + descricaoBanco());
  console.log("Ferrum em http://127.0.0.1:" + servidor.address().port);
});
