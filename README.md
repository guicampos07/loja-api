# Loja API — Gestão de Estoque

API REST para gestão de estoque de uma loja de roupas: cadastro de produtos,
filtros por categoria/tamanho, busca por nome e controle de entrada/saída de
estoque sem deixar o saldo ficar negativo.

Projeto de portfólio para demonstrar, na prática, os fundamentos de back-end
com Node.js: arquitetura em camadas, validação de dados, tratamento
consistente de erros, testes automatizados e integração com PostgreSQL.

## Tecnologias

- **Node.js 20+** e **Express** — servidor HTTP e rotas
- **PostgreSQL** (driver `pg`) — persistência em produção, via Docker
- **Zod** — validação dos dados de entrada
- **node:test + Supertest** — testes automatizados de integração
- **GitHub Actions** — CI rodando os testes a cada push/pull request

## Arquitetura

```
Requisição HTTP
      │
      ▼
  routes/          define os endpoints e conecta cada um ao controller
      │
      ▼
  controllers/     traduz HTTP ↔ aplicação e valida a entrada com Zod
      │
      ▼
  services/        regras de negócio (ex.: estoque nunca fica negativo)
      │
      ▼
  repositories/    acesso a dados, duas implementações com a mesma interface:
      │              • InMemoryProdutoRepository  (testes e uso sem banco)
      │              • PostgresProdutoRepository  (produção, via DATABASE_URL)
      ▼
  PostgreSQL / memória
```

A decisão central é o **padrão Repository com injeção de dependência**: o
service não sabe se os dados estão em memória ou no PostgreSQL. Isso permite
testar a API inteira sem banco de dados e trocar a persistência sem tocar nas
regras de negócio.

## Como rodar

### Sem banco (repositório em memória)

```bash
npm install
npm run dev
```

A API sobe em `http://localhost:3000`. Os dados ficam só em memória e somem
ao reiniciar.

### Com PostgreSQL via Docker

```bash
docker compose up -d   # sobe o Postgres e aplica db/schema.sql
cp .env.example .env   # e descomente a linha DATABASE_URL
npm run dev
```

Com `DATABASE_URL` definida, a API usa o PostgreSQL automaticamente.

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

### Exemplo: cadastrar um produto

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

Resposta `201 Created` com o produto e seu `id`.

### Exemplo: saída de estoque

```bash
curl -X PATCH http://localhost:3000/produtos/1/estoque \
  -H "Content-Type: application/json" \
  -d '{ "tipo": "saida", "quantidade": 3 }'
```

Se a saída for maior que o estoque disponível, a API responde `422` com o
código `ESTOQUE_INSUFICIENTE` e não altera o saldo.

## Testes

```bash
npm test
```

14 testes de integração cobrindo health check, CRUD completo, filtros/busca,
validação de entrada, 404 padronizado e as regras de ajuste de estoque.

## Roadmap

- Autenticação com JWT
- Registro de vendas e relatórios
- Documentação interativa com Swagger/OpenAPI
- Deploy em nuvem
