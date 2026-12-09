# Etapa 06 — API REST

## 1. Tecnologia escolhida e mudança em relação à proposta

A proposta (Etapa 01) previa Java, Spring Boot e PostgreSQL. A própria proposta registrava que essas escolhas poderiam mudar durante a implementação, e o enunciado da disciplina permite a troca desde que a solução continue coerente.

O servidor foi implementado em **Node.js 24**, usando apenas módulos nativos (`node:http`, `node:fs`, `node:path` e, a partir da Etapa 07, `node:sqlite`). Motivos da troca:

- **Uma única linguagem no projeto.** Front-end e back-end ficam em JavaScript. As regras de negócio escritas e testadas no navegador nas Etapas 04 e 05 (`client/js/store.js`) foram levadas para o servidor em `server/dominio.js`, com as mesmas funções (`adicionarEquipamento`, `registrarEmprestimo`, `getStats` etc.), em vez de serem reescritas em outra linguagem.
- **Execução simples para a avaliação.** A API não depende de bibliotecas externas: basta ter o Node.js instalado. Não há JDK, Maven nem servidor de banco para configurar.
- **Mesma arquitetura prevista.** A separação planejada na proposta foi mantida: interface → API REST (HTTP/JSON) → regras de negócio → persistência.

O enunciado cita Node.js/Express como opção. Foi usado o módulo `node:http` diretamente, sem Express, porque a API tem poucas rotas e a tabela de rotas em `server/api.js` cumpre o mesmo papel.

## 2. Como executar

Requisito: Node.js 24 ou superior.

```sh
npm install
npm run build
npm start
```

A API responde em http://127.0.0.1:3000/api. A porta pode ser trocada com a variável `PORT`.

Organização do servidor:

| Arquivo | Responsabilidade |
|---|---|
| `server/index.js` | Servidor HTTP: lê o corpo JSON, define o código de resposta e formata os erros |
| `server/api.js` | Tabela de rotas, validação de tipos e conversão dos erros de negócio em códigos HTTP |
| `server/dominio.js` | Regras de negócio (disponibilidade, datas, duplicidade, situação do equipamento) |
| `server/repositorio.js` | Acesso aos dados (memória na Etapa 06, SQLite na Etapa 07) |
| `server/constantes.js` | Categorias, situações e data de referência |

## 3. Endpoints

Todos os caminhos começam com `/api`. As requisições com corpo devem usar `Content-Type: application/json`.

### Recurso principal: equipamentos

| Método | Caminho | Operação | Sucesso |
|---|---|---|---|
| GET | `/equipamentos` | Lista. Filtros opcionais na query: `categoria`, `situacao` | 200 |
| GET | `/equipamentos/{id}` | Consulta individual | 200 |
| POST | `/equipamentos` | Cadastra. Obrigatórios: `nome`, `identificacao`, `categoria`. Opcional: `descricao` | 201 + cabeçalho `Location` |
| PUT | `/equipamentos/{id}` | Altera `nome`, `identificacao`, `categoria` e `descricao` | 200 |
| DELETE | `/equipamentos/{id}` | Exclui equipamento disponível e sem histórico | 204 sem corpo |

### Recursos complementares

| Método | Caminho | Operação | Sucesso |
|---|---|---|---|
| GET | `/emprestimos` | Histórico. Filtros: `situacao=aberto` ou `devolvido`, `equipamentoId` | 200 |
| POST | `/emprestimos` | Registra empréstimo: `equipamentoId`, `responsavel`, `dataEmprestimo`, `previsaoDevolucao`, `observacoes` (opcional) | 201 |
| PATCH | `/emprestimos/{id}/devolucao` | Registra a devolução: `dataDevolucao` | 200 |
| GET | `/manutencoes` | Histórico. Filtros: `situacao=em-andamento` ou `concluida`, `equipamentoId` | 200 |
| POST | `/manutencoes` | Registra manutenção: `equipamentoId`, `descricao`, `dataInicio`, `observacoes` (opcional) | 201 |
| PATCH | `/manutencoes/{id}/conclusao` | Conclui a manutenção: `dataConclusao` | 200 |
| GET | `/categorias` | Lista de categorias aceitas (`valor` e `rotulo`) | 200 |
| GET | `/dashboard` | Totais, empréstimos pendentes e movimentações recentes | 200 |

Categorias aceitas: `ferramenta-manual`, `ferramenta-eletrica`, `equipamento-medicao` e `equipamento-seguranca`. Datas usam o formato `AAAA-MM-DD`.

A situação do equipamento (`disponivel`, `emprestado`, `manutencao`) é controlada pelo servidor: muda quando um empréstimo ou uma manutenção é registrada ou concluída. Um `PUT` que tente alterar a situação diretamente recebe 409.

No cadastro, um equipamento pode entrar já emprestado ou em manutenção. Para isso, envie `"situacao": "emprestado"` com um objeto `emprestimo` (`responsavel`, `dataEmprestimo`, `previsaoDevolucao`) ou `"situacao": "manutencao"` com um objeto `manutencao` (`descricao`, `dataInicio`). O servidor cria o equipamento e o registro correspondente na mesma operação.

## 4. Códigos HTTP e formato dos erros

| Código | Quando ocorre |
|---|---|
| 200 | Consulta ou alteração bem-sucedida |
| 201 | Cadastro bem-sucedido |
| 204 | Exclusão bem-sucedida (sem corpo) |
| 400 | JSON malformado ou corpo que não é um objeto |
| 404 | Rota inexistente ou registro não encontrado |
| 405 | Método não suportado na rota (o cabeçalho `Allow` informa os métodos aceitos) |
| 409 | Conflito com o estado atual: patrimônio duplicado, equipamento indisponível, exclusão bloqueada |
| 413 | Corpo maior que 64 KB |
| 415 | Requisição com corpo sem `Content-Type: application/json` |
| 422 | Dados inválidos: campo obrigatório vazio, categoria inexistente, data fora de ordem |
| 500 | Falha interna (registrada no console do servidor) |

Todas as respostas de erro têm o mesmo formato. `mensagem` resume o problema e `erros` traz a mensagem de cada campo, usada pela interface para marcar o campo inválido:

```json
{ "ok": false, "mensagem": "Texto principal", "erros": { "campo": "Mensagem do campo" } }
```

## 5. Exemplos de requisições e respostas

Os exemplos abaixo foram obtidos com o servidor em execução sobre um banco novo (dados de demonstração). Os IDs podem variar.

### Listar equipamentos disponíveis

```http
GET /api/equipamentos?situacao=disponivel
```

Resposta `200` (trecho):

```json
[
  { "id": 4, "nome": "Chave de Torque", "identificacao": "CT-004", "descricao": "Chave de torque 10-60Nm",
    "categoria": "ferramenta-manual", "dataCadastro": "2026-08-02", "situacao": "disponivel", "possuiHistorico": true },
  { "id": 5, "nome": "Parafusadeira", "identificacao": "PF-005", "descricao": "Parafusadeira a bateria 12V",
    "categoria": "ferramenta-eletrica", "dataCadastro": "2026-08-03", "situacao": "disponivel", "possuiHistorico": false }
]
```

### Cadastrar equipamento

```http
POST /api/equipamentos
Content-Type: application/json

{ "nome": "Alicate", "identificacao": "AL-101", "categoria": "ferramenta-manual" }
```

Resposta `201` (cabeçalho `Location: /api/equipamentos/9`):

```json
{ "id": 9, "nome": "Alicate", "identificacao": "AL-101", "descricao": "", "categoria": "ferramenta-manual",
  "situacao": "disponivel", "dataCadastro": "2026-12-09", "possuiHistorico": false }
```

### Consultar um equipamento

```http
GET /api/equipamentos/9
```

Resposta `200`: o mesmo objeto do cadastro.

### Alterar equipamento

```http
PUT /api/equipamentos/9
Content-Type: application/json

{ "nome": "Alicate revisado", "identificacao": "AL-101", "categoria": "ferramenta-manual", "descricao": "Cabo isolado" }
```

Resposta `200`:

```json
{ "id": 9, "nome": "Alicate revisado", "identificacao": "AL-101", "descricao": "Cabo isolado",
  "categoria": "ferramenta-manual", "dataCadastro": "2026-12-09", "situacao": "disponivel", "possuiHistorico": false }
```

### Excluir equipamento

```http
DELETE /api/equipamentos/10
```

Resposta `204`, sem corpo. Uma nova consulta a `/api/equipamentos/10` retorna `404`:

```json
{ "ok": false, "mensagem": "Equipamento não encontrado.", "erros": { "geral": "Equipamento não encontrado." } }
```

### Registrar empréstimo

```http
POST /api/emprestimos
Content-Type: application/json

{ "equipamentoId": 9, "responsavel": "Ana Souza", "dataEmprestimo": "2026-12-01", "previsaoDevolucao": "2026-12-05" }
```

Resposta `201`. O equipamento 9 passa para a situação `emprestado`:

```json
{ "id": 4, "equipamentoId": 9, "responsavel": "Ana Souza", "dataEmprestimo": "2026-12-01",
  "previsaoDevolucao": "2026-12-05", "dataDevolucao": null, "observacoes": "", "situacao": "aberto" }
```

### Registrar devolução

```http
PATCH /api/emprestimos/4/devolucao
Content-Type: application/json

{ "dataDevolucao": "2026-12-04" }
```

Resposta `200`. O equipamento volta para `disponivel`:

```json
{ "id": 4, "equipamentoId": 9, "responsavel": "Ana Souza", "dataEmprestimo": "2026-12-01",
  "previsaoDevolucao": "2026-12-05", "dataDevolucao": "2026-12-04", "observacoes": "", "situacao": "devolvido" }
```

### Registrar e concluir manutenção

```http
POST /api/manutencoes
Content-Type: application/json

{ "equipamentoId": 9, "descricao": "Troca do cabo", "dataInicio": "2026-12-05" }
```

Resposta `201`:

```json
{ "id": 3, "equipamentoId": 9, "descricao": "Troca do cabo", "dataInicio": "2026-12-05",
  "dataConclusao": null, "situacao": "em-andamento", "observacoes": "" }
```

```http
PATCH /api/manutencoes/3/conclusao
Content-Type: application/json

{ "dataConclusao": "2026-12-06" }
```

Resposta `200`, com `"situacao": "concluida"` e `"dataConclusao": "2026-12-06"`.

### Exemplos de erro

Campos obrigatórios vazios — `POST /api/equipamentos` com `{ "nome": "", "identificacao": "", "categoria": "" }` → `422`:

```json
{ "ok": false, "mensagem": "Informe o nome do equipamento.",
  "erros": { "nome": "Informe o nome do equipamento.",
             "identificacao": "Informe a identificação (patrimônio).",
             "categoria": "Selecione uma categoria." } }
```

Patrimônio duplicado (a comparação ignora maiúsculas) — `POST /api/equipamentos` com `"identificacao": "al-101"` → `409`:

```json
{ "ok": false, "mensagem": "Já existe um equipamento com essa identificação.",
  "erros": { "identificacao": "Já existe um equipamento com essa identificação." } }
```

Empréstimo de equipamento já emprestado → `409`:

```json
{ "ok": false, "mensagem": "Este equipamento não está disponível para empréstimo.",
  "erros": { "equipamento": "Este equipamento não está disponível para empréstimo." } }
```

Exclusão de equipamento emprestado — `DELETE /api/equipamentos/9` → `409`:

```json
{ "ok": false, "mensagem": "Não é possível excluir \"Alicate revisado\": o equipamento está emprestado.",
  "erros": { "geral": "Não é possível excluir \"Alicate revisado\": o equipamento está emprestado." } }
```

Método não suportado — `PATCH /api/equipamentos/1` → `405`, com cabeçalho `Allow: GET, PUT, DELETE`:

```json
{ "ok": false, "mensagem": "Método não permitido.", "erros": { "geral": "Método não permitido." } }
```

## 6. Testar com curl

```sh
curl http://127.0.0.1:3000/api/equipamentos
curl -X POST http://127.0.0.1:3000/api/equipamentos -H "Content-Type: application/json" -d "{\"nome\":\"Alicate\",\"identificacao\":\"AL-101\",\"categoria\":\"ferramenta-manual\"}"
curl http://127.0.0.1:3000/api/equipamentos/9
curl -X PUT http://127.0.0.1:3000/api/equipamentos/9 -H "Content-Type: application/json" -d "{\"nome\":\"Alicate revisado\",\"identificacao\":\"AL-101\",\"categoria\":\"ferramenta-manual\",\"descricao\":\"\"}"
curl -X DELETE -i http://127.0.0.1:3000/api/equipamentos/9
```

As aspas escapadas com `\"` funcionam tanto no Prompt de Comando do Windows quanto no terminal do Linux e do macOS.

## 7. Testar com Postman

Importe [a coleção Ferrum](Ferrum.postman_collection.json). Com o servidor iniciado, execute as requisições na ordem: Listar, Cadastrar, Consultar, Editar, Excluir e Conferir exclusão. O cadastro guarda o ID recebido na variável `equipamentoId`, usada pelas requisições seguintes. A última consulta deve retornar 404.

Os fluxos de empréstimo e manutenção podem ser reproduzidos com os exemplos da seção 5 ou pela interface da aplicação.
