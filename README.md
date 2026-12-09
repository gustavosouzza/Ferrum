# Ferrum

Aplicação web de controle de equipamentos compartilhados. O painel acompanha disponibilidade, empréstimos, devoluções e manutenções. A interface é feita em React e consome a API REST própria, escrita em Node.js com SQLite.

## Executar

Instale o Node.js 24 ou superior. Na pasta que contém package.json, execute:

```sh
npm install
npm run build
npm start
```

Abra http://127.0.0.1:3000 no navegador. O servidor entrega a interface e a API no mesmo endereço. Use Ctrl+C no terminal para encerrar. A primeira execução cria data/ferrum.sqlite com os dados de demonstração.

Para desenvolver a interface com recarga automática, deixe `npm start` rodando e, em outro terminal, execute `npm run dev`. A interface abre em http://localhost:5173.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface | React 19, React Router e Vite |
| API | Node.js 24 com módulos nativos (`node:http`), JSON |
| Banco de dados | SQLite, pelo driver nativo `node:sqlite` |

A proposta previa Java, Spring Boot e PostgreSQL. A troca e seus motivos estão explicados na [Etapa 06](docs/etapa-06.md#1-tecnologia-escolhida-e-mudança-em-relação-à-proposta) e na [Etapa 07](docs/etapa-07.md#1-escolha-do-banco).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `web/` | Interface em React (componentes, páginas, estado global, cliente da API) |
| `server/` | API REST, regras de negócio e acesso ao SQLite |
| `docs/` | Documentação de cada etapa, coleção Postman e evidências |

## Entregas da disciplina

- [Proposta, domínio e operações](docs/proposta.md)
- [Etapa 02 — HTML semântico](docs/etapa-02.md)
- [Etapa 03 — CSS responsivo](docs/etapa-03.md)
- [Etapa 04 — JavaScript](docs/etapa-04.md)
- [Etapa 05 — comunicação simulada](docs/etapa-05.md)
- [Etapa 06 — API REST, exemplos e coleção Postman](docs/etapa-06.md)
- [Etapa 07 — banco de dados e persistência](docs/etapa-07.md)
- [Etapa 08 — interface com React](docs/etapa-08.md)

Cada documento descreve o projeto no estado da sua etapa. O código de cada entrega pode ser consultado pelas tags `etapa-01` a `etapa-08`. A interface sem framework (HTML, CSS e JavaScript puro, Etapas 02 a 07) foi substituída pela versão em React na Etapa 08 e continua disponível na tag `etapa-07`.

Observação sobre a tag `etapa-07`: a última linha de `server/schema.sql` nessa tag tem um caractere `s` digitado por engano, que impede a criação do banco em um clone novo. Para executar essa tag, apague essa linha antes de iniciar o servidor. A correção está explicada no [documento da Etapa 07](docs/etapa-07.md#2-criação-do-banco).
