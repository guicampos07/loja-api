import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { InMemoryProdutoRepository } from "../src/repositories/InMemoryProdutoRepository.js";

// Cada teste começa com um repositório vazio: isolamento total, sem banco.
let app;

beforeEach(() => {
  app = createApp(new InMemoryProdutoRepository());
});

const calca = {
  nome: "Calça jeans skinny",
  categoria: "calças",
  tamanho: "40",
  cor: "azul",
  preco: 129.9,
  quantidadeEstoque: 10,
};

async function criarProduto(dados = calca) {
  const res = await request(app).post("/produtos").send(dados);
  assert.equal(res.status, 201);
  return res.body.data;
}

describe("GET /health", () => {
  it("responde ok", async () => {
    const res = await request(app).get("/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
  });
});

describe("CRUD /produtos", () => {
  it("cria um produto e retorna 201 com id", async () => {
    const produto = await criarProduto();
    assert.equal(produto.id, 1);
    assert.equal(produto.nome, calca.nome);
    assert.equal(produto.quantidadeEstoque, 10);
  });

  it("lista produtos e filtra por categoria, tamanho e busca", async () => {
    await criarProduto();
    await criarProduto({ ...calca, nome: "Camiseta oversized", categoria: "camisetas", tamanho: "M", cor: "preta" });

    const todos = await request(app).get("/produtos");
    assert.equal(todos.body.total, 2);

    const porCategoria = await request(app).get("/produtos?categoria=camisetas");
    assert.equal(porCategoria.body.total, 1);
    assert.equal(porCategoria.body.data[0].nome, "Camiseta oversized");

    const porTamanho = await request(app).get("/produtos?tamanho=40");
    assert.equal(porTamanho.body.total, 1);

    const porBusca = await request(app).get("/produtos?busca=jeans");
    assert.equal(porBusca.body.total, 1);
  });

  it("busca por id e retorna 404 para id inexistente", async () => {
    const produto = await criarProduto();
    const res = await request(app).get(`/produtos/${produto.id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.id, produto.id);

    const naoExiste = await request(app).get("/produtos/999");
    assert.equal(naoExiste.status, 404);
    assert.equal(naoExiste.body.error.code, "PRODUTO_NAO_ENCONTRADO");
  });

  it("atualiza um produto parcialmente (PATCH)", async () => {
    const produto = await criarProduto();
    const res = await request(app).patch(`/produtos/${produto.id}`).send({ preco: 99.9 });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.preco, 99.9);
    assert.equal(res.body.data.nome, calca.nome); // outros campos intactos
  });

  it("remove um produto (204) e depois retorna 404", async () => {
    const produto = await criarProduto();
    const res = await request(app).delete(`/produtos/${produto.id}`);
    assert.equal(res.status, 204);

    const depois = await request(app).get(`/produtos/${produto.id}`);
    assert.equal(depois.status, 404);
  });
});

describe("Validação", () => {
  it("rejeita produto sem nome e com preço negativo", async () => {
    const res = await request(app).post("/produtos").send({ ...calca, nome: "", preco: -5 });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, "VALIDACAO");
    assert.ok(res.body.error.details.length >= 2);
  });

  it("rejeita estoque inicial negativo", async () => {
    const res = await request(app).post("/produtos").send({ ...calca, quantidadeEstoque: -1 });
    assert.equal(res.status, 400);
  });

  it("rejeita id não numérico", async () => {
    const res = await request(app).get("/produtos/abc");
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, "ID_INVALIDO");
  });

  it("retorna 404 em rota desconhecida no formato padrão", async () => {
    const res = await request(app).get("/nao-existe");
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, "ROTA_NAO_ENCONTRADA");
  });
});

describe("PATCH /produtos/:id/estoque", () => {
  it("registra entrada e saída de estoque", async () => {
    const produto = await criarProduto(); // estoque 10

    const entrada = await request(app)
      .patch(`/produtos/${produto.id}/estoque`)
      .send({ tipo: "entrada", quantidade: 5 });
    assert.equal(entrada.body.data.quantidadeEstoque, 15);

    const saida = await request(app)
      .patch(`/produtos/${produto.id}/estoque`)
      .send({ tipo: "saida", quantidade: 3 });
    assert.equal(saida.body.data.quantidadeEstoque, 12);
  });

  it("impede estoque negativo com 422 e não altera o saldo", async () => {
    const produto = await criarProduto(); // estoque 10
    const res = await request(app)
      .patch(`/produtos/${produto.id}/estoque`)
      .send({ tipo: "saida", quantidade: 11 });
    assert.equal(res.status, 422);
    assert.equal(res.body.error.code, "ESTOQUE_INSUFICIENTE");

    const depois = await request(app).get(`/produtos/${produto.id}`);
    assert.equal(depois.body.data.quantidadeEstoque, 10);
  });

  it("retorna 404 ao ajustar estoque de produto inexistente", async () => {
    const res = await request(app)
      .patch("/produtos/999/estoque")
      .send({ tipo: "entrada", quantidade: 1 });
    assert.equal(res.status, 404);
  });

  it("rejeita quantidade zero ou tipo inválido", async () => {
    const produto = await criarProduto();
    const zero = await request(app)
      .patch(`/produtos/${produto.id}/estoque`)
      .send({ tipo: "entrada", quantidade: 0 });
    assert.equal(zero.status, 400);

    const tipoInvalido = await request(app)
      .patch(`/produtos/${produto.id}/estoque`)
      .send({ tipo: "transferencia", quantidade: 1 });
    assert.equal(tipoInvalido.status, 400);
  });
});
