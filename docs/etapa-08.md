# Etapa 08 — Aplicação com framework front-end

## 1. Objetivo e escolha da biblioteca

A interface final do Ferrum foi reescrita com **React 19**, usando **Vite** como ferramenta de desenvolvimento e build e **React Router** para a navegação. A API Node.js e o banco SQLite das Etapas 06 e 07 continuam os mesmos. O React consome a API pelos mesmos endpoints.

O React foi escolhido por três motivos:

- **Componentes como funções.** Cada parte da tela é uma função JavaScript que recebe dados (props) e devolve JSX. O código continua sendo JavaScript, que é a linguagem usada nas etapas anteriores.
- **Fluxo de dados em uma direção.** O estado fica em um lugar, desce para os componentes por props e só muda por funções definidas para isso. Esse modelo é previsível e simples de explicar.
- **Ecossistema.** Vite, React Router e o próprio React são ferramentas muito usadas no mercado e bem documentadas.

A versão sem framework (Etapas 02 a 07) continua disponível nas tags `etapa-02` a `etapa-07` do repositório.

## 2. Como executar

Requisitos: Node.js 24 ou superior. O Node 24 traz o `node:sqlite` usado pela API.

```sh
npm install        # instala React, React Router e Vite
npm run build      # gera a interface em web/dist
npm start          # inicia a API e a interface em http://127.0.0.1:3000
```

Na primeira execução, a API cria `data/ferrum.sqlite` com os dados de demonstração.

**Modo de desenvolvimento** (recarrega a tela ao salvar um arquivo). Use dois terminais:

```sh
npm start          # terminal 1: API na porta 3000
npm run dev        # terminal 2: interface em http://localhost:5173
```

O Vite repassa as chamadas `/api` para a porta 3000 (configuração em `vite.config.js`).

## 3. Estrutura do front-end

```text
web/
├── index.html                  página única onde o React é montado (<div id="raiz">)
└── src/
    ├── main.jsx                ponto de entrada: roteador + estado global + App
    ├── App.jsx                 mapa de rotas
    ├── api/
    │   ├── cliente.js          fetch, conversão de JSON e tratamento de erros HTTP
    │   └── ferrum.js           uma função por operação da API
    ├── estado/
    │   ├── reducer.js          como o estado global muda a cada ação
    │   └── FerrumContext.jsx   Provider + hook useFerrum()
    ├── hooks/
    │   ├── useConsulta.js      consulta com carregamento, erro e recarregar()
    │   └── useFormulario.js    valores, erros por campo e estado de envio
    ├── componentes/
    │   ├── layout/             Layout, Topbar
    │   ├── ui/                 componentes genéricos reutilizados em todo o sistema
    │   ├── equipamentos/       formulário, filtro, tabela e exclusão
    │   ├── emprestimos/        formulários de empréstimo/devolução e histórico
    │   ├── manutencoes/        formulários de manutenção/conclusão e histórico
    │   └── dashboard/          indicadores e movimentações
    ├── paginas/                uma página por rota
    ├── util/                   formatação de datas e regra de exclusão
    └── estilos/                CSS das etapas anteriores + complementos (app.css)
```

## 4. Como o React organiza os componentes

Um componente React é uma **função que devolve JSX**, uma sintaxe parecida com HTML que é convertida em JavaScript. O React chama essa função sempre que os dados do componente mudam e atualiza no DOM apenas o que mudou.

```jsx
export default function Etiqueta({ situacao }) {
  const [classe, rotulo] = SITUACOES[situacao];
  return <span className={`etiqueta etiqueta-${classe}`}>{rotulo}</span>;
}
```

A interface é uma **árvore de componentes**. Os componentes maiores são montados a partir dos menores:

```text
main.jsx
└── BrowserRouter                         (navegação)
    └── FerrumProvider                    (estado global)
        └── App                           (rotas)
            └── Layout
                ├── Topbar
                ├── <Outlet />  →  página da rota atual, por exemplo:
                │   └── Equipamentos
                │       ├── CabecalhoPagina
                │       ├── Secao → FiltroEquipamentos → Campo × 3
                │       └── Secao → TabelaEquipamentos → Tabela
                │                                         ├── Etiqueta
                │                                         └── ExcluirEquipamento → DialogoConfirmacao
                └── Notificacoes
```

Os componentes estão separados em três níveis:

| Nível | Pasta | Papel | Exemplos |
|---|---|---|---|
| Páginas | `paginas/` | Uma por rota. Buscam os dados e organizam a tela. | `Equipamentos`, `EquipamentoDetalhe`, `EquipamentoEditar` |
| Componentes de domínio | `componentes/equipamentos`, `emprestimos`, ... | Partes de uma funcionalidade. | `FormEquipamento`, `TabelaEmprestimos`, `ExcluirEquipamento` |
| Componentes genéricos | `componentes/ui/` | Não conhecem o domínio; servem para qualquer tela. | `Campo`, `Tabela`, `Secao`, `Etiqueta`, `Carregando`, `DialogoConfirmacao` |

### Reutilização

| Componente | Onde é reutilizado |
|---|---|
| `Campo` | Os 5 formulários e o filtro (texto, busca, data, seleção e área de texto) |
| `Tabela` | Listagem de equipamentos, pendentes do painel, históricos de empréstimos e manutenções |
| `FormEquipamento` | Cadastro (`EquipamentoNovo`) e edição (`EquipamentoEditar`) |
| `TabelaEmprestimos` / `TabelaManutencoes` | Telas de Empréstimos/Manutenções e tela de detalhes do equipamento |
| `ExcluirEquipamento` | Linha da tabela (versão compacta) e tela de detalhes |
| `CartaoIndicador` | Os quatro indicadores do painel |
| `Secao`, `CabecalhoPagina`, `Etiqueta`, `Carregando`, `MensagemErro` | Todas as páginas |
| `useConsulta`, `useFormulario` | Hooks reutilizados por todas as consultas e formulários |

## 5. Como o React organiza o estado

O **estado** são os dados que, ao mudar, fazem a interface ser redesenhada. No Ferrum ele está organizado em três camadas:

**a) Estado local (`useState`).** Pertence a um único componente. Exemplos: os filtros da lista em `Equipamentos`, o diálogo aberto ou fechado em `ExcluirEquipamento` e os valores digitados nos formulários (`useFormulario`).

```jsx
const [filtros, setFiltros] = useState(FILTROS_VAZIOS);
```

**b) Estado derivado (`useMemo`).** É calculado a partir de outro estado e não é armazenado. A lista filtrada é recalculada sempre que a lista ou os filtros mudam, então nunca fica desatualizada:

```jsx
const filtrados = useMemo(() => equipamentos.filter(...), [equipamentos, filtros]);
```

**c) Estado global (Context API + `useReducer`).** Guarda os dados usados por várias telas: a lista de equipamentos, o status da consulta (carregando, pronto ou erro), as categorias e as notificações. O `FerrumProvider` envolve toda a aplicação, e qualquer componente acessa esse estado com o hook `useFerrum()`, sem passar props por vários níveis.

Todas as mudanças passam pelo **reducer**, uma função pura que recebe o estado atual e uma ação e devolve o novo estado:

```js
case "equipamentos/removido":
  return { ...estado, equipamentos: estado.equipamentos.filter((e) => e.id !== acao.id) };
```

Fluxo de uma operação, como a exclusão:

```text
clique em "Sim, excluir"
  → ExcluirEquipamento chama excluirEquipamento(id)          (ação do contexto)
    → api.excluirEquipamento(id)  →  DELETE /api/equipamentos/9  →  204
    → dispatch({ type: "equipamentos/removido", id })
      → reducer devolve um novo estado sem o item
        → React redesenha quem usa a lista: tabela, contagem "8 de 8", selects
```

## 6. Comunicação entre componentes

| Mecanismo | Direção | Exemplo no Ferrum |
|---|---|---|
| **Props** | pai → filho | `Equipamentos` passa `equipamentos={filtrados}` para `TabelaEquipamentos` |
| **Funções por props (callbacks)** | filho → pai | `FiltroEquipamentos` chama `aoAlterar(novosFiltros)`; `FormEquipamento` chama `aoEnviar(dados)`; `ExcluirEquipamento` chama `aoExcluido()` para a página de detalhes navegar |
| **`children`** | composição | `Secao` e `CabecalhoPagina` recebem o conteúdo de quem as usa |
| **Context** | qualquer componente ↔ estado global | `useFerrum()` em páginas, tabelas e notificações |
| **URL (React Router)** | entre páginas | `useParams()` lê o `:id` em `/equipamentos/:id`; o botão "Emprestar" abre `/emprestimos?equipamento=6` e o formulário já vem com o equipamento selecionado |

O `FormEquipamento` não sabe se está criando ou editando. Quem decide é a página: `EquipamentoNovo` passa uma função que chama `criarEquipamento`, e `EquipamentoEditar` passa uma que chama `atualizarEquipamento`.

## 7. Consumo da API própria

Toda a comunicação passa por `web/src/api/cliente.js`. A função `requisicao()` usa `fetch`, converte o JSON e transforma respostas de erro em um `ErroApi`, que guarda o status HTTP e os erros por campo enviados pelo servidor. O arquivo `api/ferrum.js` expõe uma função por operação:

| Função | Requisição |
|---|---|
| `listarEquipamentos()` | `GET /api/equipamentos` |
| `buscarEquipamento(id)` | `GET /api/equipamentos/{id}` |
| `criarEquipamento(dados)` | `POST /api/equipamentos` |
| `editarEquipamento(id, dados)` | `PUT /api/equipamentos/{id}` |
| `excluirEquipamento(id)` | `DELETE /api/equipamentos/{id}` |
| `listarEmprestimos(filtros)`, `registrarEmprestimo`, `registrarDevolucao` | `GET/POST /api/emprestimos`, `PATCH /api/emprestimos/{id}/devolucao` |
| `listarManutencoes(filtros)`, `registrarManutencao`, `concluirManutencao` | `GET/POST /api/manutencoes`, `PATCH /api/manutencoes/{id}/conclusao` |
| `resumo()`, `categorias()` | `GET /api/dashboard`, `GET /api/categorias` |

Ajustes feitos na API para a nova interface:

- `GET /api/categorias`: os selects de categoria vêm do servidor, sem lista duplicada no front-end.
- `possuiHistorico` nas respostas de equipamento: a interface desabilita "Excluir" e explica o motivo antes de o usuário tentar.
- Filtro `?equipamentoId=` em `/api/emprestimos` e `/api/manutencoes`, usado nos históricos da tela de detalhes.
- `server/constantes.js`: o servidor deixou de importar arquivos da pasta da interface antiga.
- `server/index.js` entrega o build em `web/dist`. Endereços sem extensão (`/equipamentos/9`) devolvem `index.html`, para o React Router funcionar ao recarregar a página.
- Correção de um caractere solto no fim de `server/schema.sql`, que impedia a criação de um banco novo.
- `server/index.js` confere a rota e o método antes de ler o corpo da requisição. Antes, um `PATCH` ou `POST` em rota ou método inexistente respondia 415 (falta de JSON) em vez de 404 ou 405.

## 8. Carregamento e erros

| Situação | Tratamento | Componente |
|---|---|---|
| Consulta em andamento | Mensagem com indicador giratório, anunciada a leitores de tela (`role="status"`) | `Carregando` |
| Envio de formulário | Campos e botão desabilitados; o botão muda para "Salvando...", "Registrando..." ou "Excluindo..." | `useFormulario`, `DialogoConfirmacao` |
| Dados inválidos (422) ou conflito (409) | Mensagem abaixo de cada campo + resumo no topo do formulário; o campo recebe `aria-invalid` | `Campo`, `Alerta` |
| Recurso inexistente (404) | Tela "Equipamento não encontrado" com link de volta | `EquipamentoInexistente` |
| Servidor fora do ar ou erro 500 | Mensagem de erro com botão "Tentar novamente" | `MensagemErro` |
| Falha ao excluir | Notificação de erro | `Notificacoes` |
| Rota inexistente | Página "Página não encontrada" | `NaoEncontrada` |

A API continua sendo quem valida. A interface mostra o que o servidor responde.

## 9. Formulários

São **formulários controlados**: o valor de cada campo fica no estado do React (`useFormulario`) e cada tecla digitada atualiza esse estado. Isso permite montar o corpo da requisição, limpar o formulário após o envio e exibir os erros devolvidos pela API no campo correto.

| Formulário | Operação |
|---|---|
| `FormEquipamento` | Cadastrar e editar equipamento. No cadastro, a situação Emprestado/Em manutenção abre os campos do registro correspondente. |
| `FiltroEquipamentos` | Busca por nome ou patrimônio, categoria e situação |
| `FormEmprestimo` / `FormDevolucao` | Registrar empréstimo e devolução |
| `FormManutencao` / `FormConclusao` | Registrar e concluir manutenção |

## 10. Atualização da interface após o CRUD

| Operação | O que é atualizado |
|---|---|
| Criar | O reducer adiciona o item à lista global. A tela vai para os detalhes do novo equipamento e mostra uma notificação. |
| Editar | O reducer substitui o item. Lista, detalhes e título mostram o nome novo sem recarregar a página. |
| Excluir | O reducer remove o item. A tabela e a contagem mudam na hora. |
| Empréstimo, devolução e manutenção | O histórico da página é consultado de novo (`recarregar()`) e a lista global é recarregada, porque a situação do equipamento mudou no servidor. Os selects de equipamentos disponíveis também se atualizam. |

## 11. Jornada completa: consultar → visualizar → criar → editar → excluir

A jornada foi executada no navegador com o servidor real e um banco novo. As imagens estão em [evidencias/etapa-08](evidencias/etapa-08/).

| Passo | O que acontece | Requisição | Evidência |
|---|---|---|---|
| Consultar | Lista com patrimônio, categoria e situação; busca e filtros | `GET /api/equipamentos` | `03-consultar-lista.png`, `04-consultar-filtro.png` |
| Visualizar | Clique no nome abre os dados e os históricos do equipamento | `GET /api/equipamentos/4`, `GET /api/emprestimos?equipamentoId=4`, `GET /api/manutencoes?equipamentoId=4` | `05-visualizar-detalhes.png` |
| Criar | "Novo equipamento"; o envio vazio mostra os erros da API; depois "Alicate Universal" é cadastrado | `POST /api/equipamentos` → 422, depois 201 | `06-criar-validacao.png`, `07-criar-sucesso.png` |
| Editar | Formulário preenchido; um patrimônio duplicado é recusado; depois o nome é alterado | `PUT /api/equipamentos/9` → 409, depois 200 | `08-editar-conflito.png`, `09-editar-sucesso.png`, `10-lista-atualizada.png` |
| Excluir | Confirmação em janela; o item sai da lista | `DELETE /api/equipamentos/9` → 204 | `11-excluir-confirmacao.png`, `12-excluir-sucesso.png` |

Outras evidências: carregamento (`01`), erro de comunicação com "Tentar novamente" (`13`), empréstimo aberto a partir dos detalhes (`14`), manutenções (`15`), painel atualizado (`16`) e telas no celular (`17`, `18`).

### Roteiro para reproduzir

1. Execute `npm install`, `npm run build` e `npm start` e abra http://127.0.0.1:3000.
2. Clique em **Equipamentos** e digite "furad" em Buscar.
3. Limpe o filtro e clique em **Chave de Torque**.
4. Volte, clique em **Novo equipamento** e em **Cadastrar equipamento** sem preencher nada. Os erros aparecem nos campos.
5. Preencha Nome, Identificação e Categoria e cadastre. A tela de detalhes do novo item abre.
6. Clique em **Editar**, altere o nome e salve.
7. Clique em **Excluir** e confirme. O item desaparece da lista.

## 12. Matriz de requisitos

| Requisito | Onde está |
|---|---|
| 1. Componentização | 25 componentes em `componentes/` e 9 páginas em `paginas/`, separados em páginas, domínio e genéricos (seção 4) |
| 2. Reutilização de componentes | `Campo`, `Tabela`, `FormEquipamento`, `ExcluirEquipamento`, hooks `useConsulta` e `useFormulario` (tabela da seção 4) |
| 3. Comunicação entre componentes | Props, callbacks (`aoAlterar`, `aoEnviar`, `aoExcluido`), `children`, Context e parâmetros de URL (seção 6) |
| 4. Gerenciamento de estado | `useState` local, estado derivado com `useMemo`, estado global com Context + `useReducer` (seção 5) |
| 5. Consumo da API própria | `api/cliente.js` e `api/ferrum.js` com `fetch` para todos os endpoints (seção 7) |
| 6. Estados de carregamento | `Carregando`, botões "Salvando...", formulários com `aria-busy` (seção 8) |
| 7. Tratamento de erros | `ErroApi`, erros por campo, 404, falha de conexão com nova tentativa, notificações (seção 8) |
| 8. Formulários | 5 formulários controlados com `useFormulario` e o filtro controlado (seção 9) |
| 9. Atualização após CRUD | Reducer atualiza a lista; históricos recarregados após operações (seção 10) |
| Explicação do framework | Seções 4 e 5 |
| Jornada consultar → visualizar → criar → editar → excluir | Seção 11 |

## 13. Limitações

- A interface precisa ser compilada (`npm run build`) antes de `npm start`. Sem o build, o servidor responde 503 com a instrução.
- A lista de equipamentos é filtrada no navegador. Para o volume de uma demonstração isso é suficiente. Com milhares de itens, o filtro e a paginação deveriam ir para a API.
- Não há autenticação. Ela continua fora do escopo, como definido na proposta.
