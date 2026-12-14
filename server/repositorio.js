import pg from "pg";
import { readFileSync } from "node:fs";
import { seedData } from "./dominio.js";

/*
 * Acesso ao PostgreSQL. É o único arquivo do servidor que conhece SQL:
 * rotas (api.js) e regras (dominio.js) recebem e devolvem objetos JavaScript.
 *
 * Conexão: variável DATABASE_URL (arquivo .env) ou o padrão abaixo.
 * Na primeira execução, o banco "ferrum" é criado (se não existir), as tabelas
 * de schema.sql são aplicadas e os dados de demonstração são inseridos.
 */

const { Pool, Client, types } = pg;

// DATE volta como texto AAAA-MM-DD e TIMESTAMPTZ como ISO 8601: os formatos que o domínio usa.
types.setTypeParser(1082, (valor) => valor);
types.setTypeParser(1184, (valor) => new Date(valor).toISOString());

export const URL_PADRAO = "postgres://postgres:postgres@127.0.0.1:5432/ferrum";
const VERSAO_ESQUEMA = 1;
const TRAVA_ESCRITA = 7340; // pg_advisory_xact_lock: uma escrita por vez, como o BEGIN IMMEDIATE do SQLite
const tabelas = { equipamentos: "equipamento", emprestimos: "emprestimo", manutencoes: "manutencao" };

const endereco = new URL(process.env.DATABASE_URL || URL_PADRAO);
const fusoLocal = Intl.DateTimeFormat().resolvedOptions().timeZone;
// Horários sem fuso (dados de demonstração) são lidos no fuso do computador, como antes.
const fuso = /^[A-Za-z0-9_/+-]+$/.test(fusoLocal) ? fusoLocal : "UTC";
let pool;

/** Endereço do banco sem a senha, para mensagens no terminal. */
export function descricaoBanco() {
  return `${endereco.hostname}:${endereco.port || 5432}${endereco.pathname}`;
}

// Nomes de tabelas e colunas vêm só do esquema local; os valores sempre vão como parâmetros ($1, $2...).
const coluna = (nome) => `"${nome}"`;

async function inserir(cliente, tabela, linha) {
  const campos = Object.keys(linha);
  const marcadores = campos.map((_, i) => `$${i + 1}`).join(", ");
  await cliente.query(
    `INSERT INTO ${tabela} (${campos.map(coluna).join(", ")}) VALUES (${marcadores})`,
    Object.values(linha)
  );
}

/** Avança a sequência de ids depois de inserir registros com id definido pelo domínio. */
async function ajustarSequencia(cliente, tabela, maiorId) {
  await cliente.query(`SELECT setval('${tabela}_id_seq', GREATEST($1::int, 1), true)`, [maiorId]);
}

async function criarBancoSeNecessario() {
  const nome = endereco.pathname.slice(1);
  if (!/^[A-Za-z0-9_]+$/.test(nome)) throw new Error(`Nome de banco inválido: "${nome}".`);
  const manutencao = new URL(endereco);
  manutencao.pathname = "/postgres";
  const cliente = new Client({ connectionString: manutencao.toString() });
  await cliente.connect();
  try {
    const existe = await cliente.query("SELECT 1 FROM pg_database WHERE datname = $1", [nome]);
    if (existe.rowCount === 0) {
      await cliente.query(`CREATE DATABASE "${nome}" ENCODING 'UTF8'`);
      console.log(`Banco "${nome}" criado no PostgreSQL.`);
    }
  } finally {
    await cliente.end();
  }
}

async function prepararEsquema() {
  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    await cliente.query("SELECT pg_advisory_xact_lock($1)", [TRAVA_ESCRITA]);
    const { rows: [registro] } = await cliente.query("SELECT to_regclass('public.ferrum_meta') AS tabela");
    if (!registro.tabela) {
      await cliente.query(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
      await cliente.query("INSERT INTO ferrum_meta (versao) VALUES ($1)", [VERSAO_ESQUEMA]);
      const inicial = seedData();
      for (const tabela of Object.keys(tabelas)) {
        for (const linha of inicial[tabela]) await inserir(cliente, tabela, linha);
        await ajustarSequencia(cliente, tabela, Math.max(0, ...inicial[tabela].map((l) => l.id)));
      }
      for (const mov of inicial.movimentacoes) await inserir(cliente, "movimentacoes", mov);
      console.log("Tabelas criadas e dados de demonstração inseridos.");
    } else {
      const { rows: [meta] } = await cliente.query("SELECT versao FROM ferrum_meta LIMIT 1");
      if (meta?.versao !== VERSAO_ESQUEMA) throw new Error("Versão do banco incompatível com esta versão do Ferrum.");
    }
    await cliente.query("COMMIT");
  } catch (erro) {
    await cliente.query("ROLLBACK").catch(() => {});
    throw erro;
  } finally {
    cliente.release();
  }
}

/** Conecta ao PostgreSQL, cria o banco e as tabelas se for a primeira vez. Chamada uma vez ao iniciar. */
export async function iniciar() {
  const config = { connectionString: endereco.toString(), max: 10, options: `-c TimeZone=${fuso}` };
  pool = new Pool(config);
  pool.on("error", (erro) => console.error("Conexão com o PostgreSQL perdida:", erro.message));
  try {
    await pool.query("SELECT 1");
  } catch (erro) {
    if (erro.code !== "3D000") throw erro; // 3D000: o banco ainda não existe
    await pool.end();
    await criarBancoSeNecessario();
    pool = new Pool(config);
    pool.on("error", (e) => console.error("Conexão com o PostgreSQL perdida:", e.message));
  }
  await prepararEsquema();
}

/** Traduz os erros de conexão mais comuns em instruções para quem está rodando o projeto. */
export function explicarErroDeConexao(erro) {
  const onde = `${endereco.hostname}:${endereco.port || 5432}`;
  if (erro.code === "ECONNREFUSED") {
    return `Não foi possível conectar ao PostgreSQL em ${onde}. Verifique se o PostgreSQL está instalado e se o serviço está em execução.`;
  }
  if (erro.code === "28P01") {
    return "O PostgreSQL recusou o usuário ou a senha. Confira a linha DATABASE_URL do arquivo .env.";
  }
  if (erro.code === "ENOTFOUND") return `Servidor de banco não encontrado: ${endereco.hostname}. Confira o DATABASE_URL.`;
  return `Falha ao preparar o banco de dados: ${erro.message}`;
}

async function carregar(cliente) {
  const estado = { nextIds: {} };
  for (const [tabela, chave] of Object.entries(tabelas)) {
    estado[tabela] = (await cliente.query(`SELECT * FROM ${tabela} ORDER BY id`)).rows;
    const { rows: [seq] } = await cliente.query(
      `SELECT CASE WHEN is_called THEN last_value + 1 ELSE last_value END AS proximo FROM ${tabela}_id_seq`
    );
    estado.nextIds[chave] = Number(seq.proximo);
  }
  estado.movimentacoes = (await cliente.query("SELECT ts, texto FROM movimentacoes ORDER BY id")).rows;
  return estado;
}

// O domínio opera sobre uma cópia do estado. Apenas as linhas alteradas são escritas.
async function persistir(cliente, anterior, atual) {
  for (const tabela of Object.keys(tabelas)) {
    const antigas = new Map(anterior[tabela].map((item) => [item.id, item]));
    let maiorInserido = 0;
    for (const item of atual[tabela]) {
      const antes = antigas.get(item.id);
      if (!antes) {
        await inserir(cliente, tabela, item);
        maiorInserido = Math.max(maiorInserido, item.id);
        continue;
      }
      antigas.delete(item.id);
      const campos = Object.keys(item).filter((c) => c !== "id" && item[c] !== antes[c]);
      if (campos.length) {
        const atribuicoes = campos.map((c, i) => `${coluna(c)} = $${i + 1}`).join(", ");
        await cliente.query(
          `UPDATE ${tabela} SET ${atribuicoes} WHERE id = $${campos.length + 1}`,
          [...campos.map((c) => item[c]), item.id]
        );
      }
    }
    if (maiorInserido) await ajustarSequencia(cliente, tabela, maiorInserido);
    for (const id of antigas.keys()) await cliente.query(`DELETE FROM ${tabela} WHERE id = $1`, [id]);
  }
  for (const mov of atual.movimentacoes.slice(anterior.movimentacoes.length)) {
    await inserir(cliente, "movimentacoes", mov);
  }
}

/**
 * Executa uma operação do domínio numa transação.
 * Leitura: instantâneo consistente (REPEATABLE READ, somente leitura).
 * Escrita: uma por vez (trava consultiva); se qualquer passo falhar, nada é gravado.
 */
export async function executar(escrita, operacao) {
  const cliente = await pool.connect();
  try {
    await cliente.query(escrita ? "BEGIN" : "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    if (escrita) await cliente.query("SELECT pg_advisory_xact_lock($1)", [TRAVA_ESCRITA]);
    const estado = await carregar(cliente);
    const anterior = escrita ? structuredClone(estado) : null;
    const resultado = operacao(estado);
    if (escrita) await persistir(cliente, anterior, estado);
    await cliente.query("COMMIT");
    return resultado;
  } catch (erro) {
    await cliente.query("ROLLBACK").catch(() => {});
    throw erro;
  } finally {
    cliente.release();
  }
}
