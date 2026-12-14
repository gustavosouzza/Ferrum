# Etapa 07 — Persistência e CRUD com banco de dados

> **Atualização posterior à entrega:** depois da Etapa 08, o banco passou de SQLite para PostgreSQL, com o mesmo modelo de tabelas e as mesmas regras. Este documento descreve a Etapa 07 como foi entregue (tag `etapa-07`); a troca está explicada em [banco-postgresql.md](banco-postgresql.md).

## 1. Escolha do banco

Foi usado o **SQLite**, um banco relacional, acessado pelo driver nativo `node:sqlite` do Node.js 24.

A proposta previa PostgreSQL. A troca foi feita pelos seguintes motivos:

- **Continua relacional.** As tabelas, as chaves estrangeiras, as restrições de unicidade e as transações previstas na proposta continuam valendo. O modelo pode ser levado para o PostgreSQL sem mudanças de estrutura.
- **Sem servidor de banco para instalar.** O banco é um único arquivo (`data/ferrum.sqlite`). Quem for avaliar o projeto só precisa do Node.js.
- **Sem dependências externas.** O driver já vem no Node.js 24, então a API não precisa de ORM nem de bibliotecas de acesso ao banco.
- **Adequado ao volume.** O sistema é usado por uma equipe ou oficina, com centenas de registros, e não por milhares de usuários simultâneos.

## 2. Criação do banco

O banco é criado automaticamente na primeira execução:

```sh
npm install
npm run build
npm start
```

Ao iniciar, `server/repositorio.js` verifica a versão do banco (`PRAGMA user_version`):

- **Banco novo (versão 0):** aplica [schema.sql](../server/schema.sql), insere os dados de demonstração e marca o banco como versão 1, tudo dentro de uma transação.
- **Banco existente (versão 1):** apenas abre o arquivo. Os dados anteriores são mantidos.
- **Outra versão:** o servidor não inicia e informa que o banco é incompatível.

O arquivo padrão é `data/ferrum.sqlite`. A variável `FERRUM_DB` permite usar outro caminho. Para recomeçar do zero, encerre o servidor e apague a pasta `data/`. A pasta `data/` está no `.gitignore`, então cada clone do repositório cria o próprio banco.

Os cadastros feitos no `localStorage` do navegador nas Etapas 04 e 05 não são importados para o banco.

> **Correção após a entrega da tag `etapa-07`:** nessa tag, a última linha de `server/schema.sql` continha um caractere `s` digitado por engano. Como o esquema só é aplicado quando o banco é criado, o erro não aparecia em uma máquina que já tinha o `data/ferrum.sqlite`. Em um clone novo, o servidor parava ao iniciar com `near "s": syntax error`. A linha foi removida no commit da Etapa 08. Para executar a tag `etapa-07`, apague a última linha de `server/schema.sql` antes de iniciar o servidor.

## 3. Modelo do banco

```text
┌──────────────────────────┐
│       equipamentos       │
├──────────────────────────┤
│ PK id                    │
│    nome                  │
│    identificacao (única) │
│    descricao             │
│    categoria             │
│    situacao              │
│    dataCadastro          │
└────────────┬─────────────┘
             │ 1
     ┌───────┴────────┐
     │ N              │ N
┌────┴──────────────┐ ┌┴───────────────────┐
│    emprestimos    │ │     manutencoes    │
├───────────────────┤ ├────────────────────┤
│ PK id             │ │ PK id              │
│ FK equipamentoId  │ │ FK equipamentoId   │
│    responsavel    │ │    descricao       │
│    dataEmprestimo │ │    dataInicio      │
│ previsaoDevolucao │ │    dataConclusao   │
│    dataDevolucao  │ │    observacoes     │
│    observacoes    │ │    situacao        │
│    situacao       │ └────────────────────┘
└───────────────────┘

┌──────────────────────────┐
│       movimentacoes      │   registro de eventos exibido no dashboard
├──────────────────────────┤   (sem chave estrangeira, para manter o
│ PK id                    │    texto mesmo após a exclusão de um
│    ts                    │    equipamento)
│    texto                 │
└──────────────────────────┘
```

## 4. Entidades

| Tabela | Descrição | Restrições principais |
|---|---|---|
| `equipamentos` | Ferramenta ou equipamento controlado pelo sistema | `identificacao` única, sem diferenciar maiúsculas (`COLLATE NOCASE`); `situacao` só aceita `disponivel`, `emprestado` ou `manutencao` |
| `emprestimos` | Retirada de um equipamento por um responsável e sua devolução | `previsaoDevolucao` e `dataDevolucao` não podem ser anteriores a `dataEmprestimo`; `situacao` é `aberto` ou `devolvido` |
| `manutencoes` | Intervenção feita ou necessária em um equipamento | `dataConclusao` não pode ser anterior a `dataInicio`; `situacao` é `em-andamento` ou `concluida` |
| `movimentacoes` | Histórico de eventos em texto, mostrado no dashboard | Apenas inserção; nunca é alterado |

A proposta citava também Usuário, Categoria e Devolução. Nesta versão:

- **Devolução** faz parte do empréstimo (`dataDevolucao` e `situacao = devolvido`), porque cada empréstimo tem no máximo uma devolução.
- **Categoria** é uma lista fixa de quatro valores, definida em `server/constantes.js` e disponível em `GET /api/categorias`.
- **Usuário** é representado pelo nome do responsável no empréstimo, já que o sistema ainda não tem autenticação.

## 5. Relacionamentos

- **Equipamento 1 : N Empréstimos.** Um equipamento tem zero ou vários empréstimos ao longo do tempo. Cada empréstimo pertence a exatamente um equipamento (`emprestimos.equipamentoId → equipamentos.id`).
- **Equipamento 1 : N Manutenções.** Mesma regra (`manutencoes.equipamentoId → equipamentos.id`).
- **Um uso ativo por vez.** Os índices únicos parciais `emprestimo_aberto` e `manutencao_aberta` impedem dois empréstimos abertos ou duas manutenções em andamento para o mesmo equipamento.
- **Histórico preservado.** As chaves estrangeiras usam `ON DELETE RESTRICT`: um equipamento com empréstimos ou manutenções registrados não pode ser excluído. A API verifica isso antes e responde 409 com uma mensagem clara.

## 6. Organização: API, regras e banco

```text
server/index.js      → HTTP: lê a requisição, escolhe o código de resposta
server/api.js        → rotas e conversão de erros de negócio em 404/409/422
server/dominio.js    → regras de negócio (não conhece SQL)
server/repositorio.js→ único arquivo que fala com o SQLite
```

Para evitar acoplamento entre a API e o banco:

- `api.js` e `dominio.js` não importam o SQLite nem escrevem SQL. Eles recebem e devolvem objetos JavaScript.
- `repositorio.js` expõe uma única função, `executar(escrita, operacao)`. Ela abre uma transação, carrega os dados, entrega-os à regra de negócio e grava somente as linhas que mudaram.
- Trocar o SQLite por outro banco exige reescrever apenas `repositorio.js`. Isso já aconteceu uma vez: na Etapa 06 o mesmo arquivo guardava os dados em memória, e as rotas e regras não mudaram na Etapa 07.

## 7. Validações e tratamento de erros de persistência

As validações acontecem em duas camadas:

1. **Regras de negócio (`dominio.js`)**, antes de gravar: campos obrigatórios, datas válidas e em ordem, patrimônio duplicado, equipamento disponível. Geram respostas 422 ou 409 com a mensagem de cada campo.
2. **Restrições do banco (`schema.sql`)**, como segunda barreira: `NOT NULL`, `UNIQUE`, `CHECK` e chaves estrangeiras. Elas garantem a consistência mesmo que uma regra falhe.

Tratamento de falhas:

- **Toda escrita é uma transação** (`BEGIN IMMEDIATE`). A alteração do equipamento, o empréstimo ou a manutenção e o registro em `movimentacoes` são confirmados juntos. Se qualquer passo falhar, `ROLLBACK` desfaz tudo e nenhum dado fica pela metade.
- **Erros inesperados do banco** (arquivo bloqueado, restrição violada, disco cheio) são registrados no console do servidor, e o cliente recebe `500` com o JSON padrão: `{"ok": false, "mensagem": "Falha interna ao processar a operação."}`. Detalhes internos do SQL não são enviados ao cliente.
- **Concorrência:** `PRAGMA busy_timeout = 5000` faz o servidor esperar até 5 segundos por um bloqueio em vez de falhar na hora.
- **Integridade referencial:** `PRAGMA foreign_keys = ON` é ativado em toda conexão, já que o SQLite não o ativa por padrão.

## 8. Exemplos de operações CRUD

Os exemplos usam o equipamento como recurso principal. Os corpos completos das respostas estão no [documento da Etapa 06](etapa-06.md#5-exemplos-de-requisições-e-respostas).

| Operação | Requisição | Resposta | Efeito no banco |
|---|---|---|---|
| Create | `POST /api/equipamentos` com `{"nome":"Alicate","identificacao":"AL-101","categoria":"ferramenta-manual"}` | `201` com o equipamento e seu `id` | `INSERT` em `equipamentos` e em `movimentacoes` |
| Read (lista) | `GET /api/equipamentos?categoria=ferramenta-manual` | `200` com a lista filtrada | `SELECT` |
| Read (um) | `GET /api/equipamentos/9` | `200` com o equipamento | `SELECT` |
| Update | `PUT /api/equipamentos/9` com `{"nome":"Alicate revisado","identificacao":"AL-101","categoria":"ferramenta-manual","descricao":"Cabo isolado"}` | `200` com os dados alterados | `UPDATE` apenas nas colunas alteradas e `INSERT` em `movimentacoes` |
| Delete | `DELETE /api/equipamentos/10` | `204` | `DELETE` em `equipamentos` e `INSERT` em `movimentacoes` |
| Delete bloqueado | `DELETE /api/equipamentos/9` com empréstimo aberto | `409` com a mensagem do motivo | Nada é alterado |

Operações nas entidades relacionadas:

| Operação | Requisição | Efeito no banco (uma transação) |
|---|---|---|
| Registrar empréstimo | `POST /api/emprestimos` | `INSERT` em `emprestimos`, `UPDATE equipamentos SET situacao = 'emprestado'`, `INSERT` em `movimentacoes` |
| Registrar devolução | `PATCH /api/emprestimos/4/devolucao` | `UPDATE` em `emprestimos` (data e situação), `UPDATE equipamentos SET situacao = 'disponivel'`, `INSERT` em `movimentacoes` |
| Registrar manutenção | `POST /api/manutencoes` | `INSERT` em `manutencoes`, `UPDATE equipamentos SET situacao = 'manutencao'`, `INSERT` em `movimentacoes` |
| Concluir manutenção | `PATCH /api/manutencoes/3/conclusao` | `UPDATE` em `manutencoes`, `UPDATE equipamentos SET situacao = 'disponivel'`, `INSERT` em `movimentacoes` |

## 9. Demonstrar CRUD e persistência

1. Inicie o servidor (`npm start`) e importe a [coleção Postman](Ferrum.postman_collection.json).
2. Execute **Listar** e **Cadastrar**. Anote o ID devolvido com status 201.
3. Execute **Consultar** e **Editar**. O nome passa a ser "Alicate revisado".
4. Encerre o servidor com Ctrl+C e inicie novamente.
5. Execute **Consultar** com o mesmo ID. O nome editado continua lá, comprovando a persistência entre reinicializações.
6. Execute **Excluir** (204) e **Conferir exclusão** (404).
7. Reinicie o servidor de novo e repita **Conferir exclusão**. O resultado continua 404, comprovando que a exclusão também foi gravada.

Para conferir o conteúdo do banco diretamente, abra `data/ferrum.sqlite` em um visualizador de SQLite (por exemplo, a extensão SQLite Viewer do VS Code ou o DB Browser for SQLite).
