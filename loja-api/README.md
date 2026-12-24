# Loja API — Gestão de Estoque

API REST para gestão de estoque de uma loja de roupas: cadastro de produtos, filtros por categoria/tamanho, busca por nome e controle de entrada/saída de estoque sem deixar o saldo ficar negativo.

Projeto de portfólio desenvolvido para demonstrar, na prática, os fundamentos de back-end com Node.js: arquitetura em camadas, validação de dados, tratamento consistente de erros, testes automatizados e integração com PostgreSQL.

## Tecnologias

- **Node.js 20+** e **Express** — servidor HTTP e rotas
- **PostgreSQL** (driver `pg`) — persistência em produção, via Docker
- **Zod** — validação dos dados de entrada
- **node:test + Supertest** — testes automatizados de integração
- **GitHub Actions** — CI rodando os testes a cada push/pull request

## Arquitetura

A aplicação é dividida em camadas, cada uma com uma responsabilidade:

```
Requisição HTTP
      │
      ▼
  routes/          define os endpoints e conecta cada um ao controller
      │
      ▼
  controllers/     traduz HTTP ↔ aplicação (parâmetros, status, JSON)
      │            e valida a entrada com schemas do Zod
      ▼
  services/        regras de negócio (ex.: estoque nunca fica negativo)
      │
      ▼
  repositories/    acesso a dados — duas implementações com a mesma interface:
      │              • InMemoryProdutoRepository  (testes e uso sem banco)
      │              • PostgresProdutoRepository  (produção, via DATABASE_URL)
      ▼
  PostgreSQL / memória
```

A decisão central do projeto é o **padrão Repository com injeção de dependência**: o service não sabe se os dados estão em memória ou no PostgreSQL. Isso permite rodar e testar a API inteira sem banco de dados, e trocar a persistência sem tocar nas regras de negócio.

```
src/
├── app.js                  monta o Express (recebe o repository por injeção)
├── server.js               ponto de entrada (sobe o servidor)
├── config/database.js      escolhe memória ou PostgreSQL conforme DATABASE_URL
├── routes/                 definição dos endpoints
├── controllers/            camada HTTP
├── services/               regras de negócio
├── repositories/           acesso a dados (memória e PostgreSQL)
├── schemas/                validação com Zod
├── middlewares/            tratamento de erros e rota não encontrada
└── errors/                 erro de domínio com status HTTP
tests/                      testes de integração (node:test + Supertest)
db/schema.sql               schema da tabela produtos
docker-compose.yml          PostgreSQL local para desenvolvimento
```

## Como rodar

### Opção 1 — sem banco (repositório em memória)

Ideal para testar rápido:

```bash
npm install
npm run dev
```

A API sobe em `http://localhost:3000`. Atenção: os dados ficam só em memória e somem ao reiniciar.

### Opção 2 — com PostgreSQL via Docker

```bash
docker compose up -d          # sobe o Postgres e aplica db/schema.sql
cp .env.example .env          # e descomente a linha DATABASE_URL
DATABASE_URL=postgres://loja:loja@localhost:5432/loja_api npm start
```

Com `DATABASE_URL` definida, a API passa a usar o PostgreSQL automaticamente — nenhuma linha de código muda.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Status da API |
| GET | `/produtos` | Lista produtos (filtros: `?categoria=`, `?tamanho=`, `?busca=`) |
| POST | `/produtos` | Cadastra um produto |
| GET | `/produtos/:id` | Busca um produto pelo ID |
| PUT/PATCH | `/produtos/:id` | Atualiza um produto |
| DELETE | `/produtos/:id` | Remove um produto |
| PATCH | `/produtos/:id/estoque` | Ajusta o estoque (`entrada` ou `saida`) |

### Exemplos

Cadastrar um produto:

```bash
curl -X POST http://localhost:3000/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Calça jeans skinny",
    "categoria": "calças",
    "tamanho": "40",
    "cor": "azul",
    "preco": 129.90,
    "quantidadeEstoque": 10
  }'
```

Resposta `201 Created`:

```json
{
  "data": {
    "id": 1,
    "nome": "Calça jeans skinny",
    "categoria": "calças",
    "tamanho": "40",
    "cor": "azul",
    "preco": 129.9,
    "quantidadeEstoque": 10,
    "criadoEm": "2026-12-19T21:00:00.000Z",
    "atualizadoEm": "2026-12-19T21:00:00.000Z"
  }
}
```

Registrar uma saída de estoque (venda de 3 unidades):

```bash
curl -X PATCH http://localhost:3000/produtos/1/estoque \
  -H "Content-Type: application/json" \
  -d '{ "tipo": "saida", "quantidade": 3 }'
```

Se a saída for maior que o estoque disponível, a API responde `422` e não altera o saldo:

```json
{
  "error": {
    "code": "ESTOQUE_INSUFICIENTE",
    "message": "Estoque insuficiente: há 10 unidade(s) e a saída pedida foi de 11"
  }
}
```

Todos os erros seguem o mesmo formato (`error.code`, `error.message` e, na validação, `error.details` com o campo e o motivo), o que facilita o consumo por qualquer front-end.

## Testes

```bash
npm test
```

Os testes usam o repositório em memória, então rodam em qualquer máquina sem precisar de banco. Eles cobrem o CRUD completo, filtros e busca, erros de validação, ajuste de estoque e a rejeição de estoque negativo. O mesmo comando roda no GitHub Actions a cada push e pull request.

## Roadmap

- [ ] Autenticação com JWT e perfis de usuário (admin/vendedor)
- [ ] Módulo de vendas, baixando o estoque automaticamente
- [ ] Relatórios: produtos mais vendidos, estoque baixo, valor total em estoque
- [ ] Paginação e ordenação na listagem
- [ ] Documentação interativa com Swagger/OpenAPI
- [ ] Deploy (Render/Railway) com PostgreSQL gerenciado

## Autor

Guilherme Campos Pereira — estudante de Análise e Desenvolvimento de Sistemas, em busca da primeira oportunidade como desenvolvedor júnior/estagiário.
