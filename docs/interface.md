# Interface do Ferrum — identidade visual e componentes

Este documento descreve o redesign da interface feito depois da Etapa 08. Só a camada visual mudou: a API, o banco de dados, as rotas, o estado global (Context + `useReducer`) e as regras de negócio continuam os mesmos.

## Identidade

O Ferrum controla ferramentas e equipamentos de oficinas, laboratórios e equipes de manutenção. A identidade vem desse ambiente: navegação em carbono, conteúdo em aço claro, texto grafite e o laranja de segurança usado na sinalização industrial.

| Papel | Cor | Uso |
|---|---|---|
| Carbono | `#0f1114` | Barra lateral, avisos temporários, dicas dos gráficos |
| Aço | `#f3f4f6` | Fundo das páginas |
| Grafite | `#15181c` | Texto principal |
| Texto secundário | `#5b636b` | Descrições, rótulos, eixos |
| Laranja de segurança | `#f47230` | Marca, página atual, série "Em manutenção" |
| Laranja de ação | `#c84b0e` | Botões principais (texto branco, contraste 4,7:1) |
| Crítico | `#dc3c3d` | Atrasos, sempre com ícone e texto |

Dois elementos dão personalidade ao produto: a **faixa de sinalização** listrada no topo da barra lateral e a **plaqueta de patrimônio**, que mostra o código do equipamento (ex.: `FI-001`) como a etiqueta fixada na ferramenta. O resto da interface é sóbrio: bordas finas, sem sombras nem degradês nos cartões.

**Tipografia:** DM Sans em toda a interface, inclusive nos números dos indicadores. Barlow Condensed só nos títulos de página e nas plaquetas.

## Navegação

- **Computador:** barra lateral fixa com a marca, as quatro áreas e a situação do servidor ("Servidor conectado" ou "Servidor indisponível", conforme a última consulta à API).
- **Tablet:** a barra lateral vira uma faixa só com ícones; os nomes continuam disponíveis para leitores de tela e na dica do mouse.
- **Celular:** a mesma navegação vira uma barra inferior com ícone e nome.
- **Pesquisa rápida:** o campo da barra superior (atalho `/`) abre a lista de equipamentos já filtrada (`/equipamentos?busca=...`).

## Visão geral (dashboard)

| Bloco | Forma | Dados |
|---|---|---|
| Aviso de atraso | Faixa com ícone, texto e atalho | Empréstimos em aberto com previsão vencida (`GET /api/dashboard`) |
| Indicadores | Quatro cartões de número | Total, disponíveis, emprestados, em manutenção |
| Situação por categoria | Barras horizontais empilhadas | Equipamentos de cada categoria por situação |
| Composição do parque | Número em destaque, barra segmentada fina e lista | Divisão atual do parque, com quantidade e percentual |
| Movimentação mensal | Colunas agrupadas (6 meses) | Empréstimos (`GET /api/emprestimos`) e manutenções (`GET /api/manutencoes`) por mês de início |
| Atividade recente | Linha do tempo | Últimas movimentações registradas |
| Devoluções pendentes | Tabela | Empréstimos em aberto, do prazo mais antigo para o mais recente |

### Regras dos gráficos

- As cores das situações são fixas e seguem o item em todas as telas: Disponível `#008a17`, Emprestado `#257de0`, Em manutenção `#f47230`. A combinação foi validada para daltonismo (protanopia e deuteranopia) e para visão normal.
- Todo gráfico tem legenda, dica ao passar o mouse ou focar com o teclado (o valor aparece primeiro e o nome depois) e um botão para ver os mesmos dados em **tabela**. O laranja tem menos de 3:1 de contraste sobre o branco; por isso a tabela e a legenda com números são obrigatórias.
- Marcas finas (barras de até 24 px), 2 px de espaço entre as partes, ponta arredondada e base reta, grade em linhas finas e contínuas, um único eixo por gráfico.
- A composição do parque usa uma barra segmentada em vez de rosca: partes lado a lado são mais fáceis de comparar.
- Os gráficos são componentes React em HTML e CSS (`web/src/componentes/graficos/`), sem biblioteca externa.

## Telas

- **Equipamentos:** abas de situação com contagem, busca, filtro de categoria e tabela com nome, categoria, plaqueta, situação, data de cadastro e ações em ícones (ver, editar, excluir), todas com nome acessível.
- **Detalhes:** plaqueta, situação e categoria abaixo do título; indicadores do histórico do item; dados e históricos em tabelas.
- **Empréstimos e Manutenções:** indicadores no topo (em aberto, atrasos, devolvidos; em andamento, concluídas, tempo médio de reparo), formulários lado a lado e histórico com responsável, prazo e duração.
- **Estados vazios, erros e confirmações:** blocos com ícone, explicação e próxima ação; janela de exclusão com aviso.

## Componentes criados ou alterados

| Arquivo | Papel |
|---|---|
| `componentes/layout/Sidebar.jsx` | Navegação lateral, faixa e barra inferior no celular |
| `componentes/layout/StatusServidor.jsx` | Situação da conexão com a API, lida do estado global |
| `componentes/layout/Topbar.jsx` | Pesquisa rápida, data e marca no celular |
| `componentes/graficos/*` | Cartão com alternância gráfico/tabela, dica, barras empilhadas, colunas agrupadas, composição |
| `componentes/ui/Icone.jsx`, `Avatar.jsx`, `Plaqueta.jsx` | Ícones em SVG, iniciais do responsável, código de patrimônio |
| `util/datas.js`, `util/graficos.js` | Prazos, meses, escalas e percentuais |
| `estilos/style.css`, `app.css`, `graficos.css` | Tema, componentes de página e gráficos |

## Acessibilidade

- Link "Pular para o conteúdo" no primeiro Tab; foco visível em laranja em todos os controles.
- Contraste mínimo de 4,5:1 para textos (controles desabilitados estão fora da regra).
- Situações e atrasos nunca dependem só da cor: há sempre texto e, nos atrasos, ícone.
- Gráficos com rótulo completo no foco e versão em tabela.
- Movimento reduzido respeitado (`prefers-reduced-motion`).
