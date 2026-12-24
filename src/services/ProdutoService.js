import { AppError } from "../errors/AppError.js";

// Regras de negócio ficam aqui, isoladas de HTTP (controller)
// e de persistência (repository). Fácil de testar e de explicar.
export class ProdutoService {
  constructor(repository) {
    this.repository = repository;
  }

  async listar(filtros) {
    return this.repository.findAll(filtros);
  }

  async buscarPorId(id) {
    const produto = await this.repository.findById(id);
    if (!produto) throw new AppError("Produto não encontrado", 404, "PRODUTO_NAO_ENCONTRADO");
    return produto;
  }

  async criar(dados) {
    return this.repository.create(dados);
  }

  async atualizar(id, dados) {
    await this.buscarPorId(id); // garante 404 antes de tentar atualizar
    return this.repository.update(id, dados);
  }

  async remover(id) {
    const removido = await this.repository.delete(id);
    if (!removido) throw new AppError("Produto não encontrado", 404, "PRODUTO_NAO_ENCONTRADO");
  }

  async ajustarEstoque(id, { tipo, quantidade }) {
    const delta = tipo === "entrada" ? quantidade : -quantidade;
    const atualizado = await this.repository.adjustStock(id, delta);
    if (atualizado) return atualizado;

    // adjustStock retorna null em dois casos: produto inexistente
    // ou estoque insuficiente. Aqui distinguimos para responder certo.
    const existente = await this.repository.findById(id);
    if (!existente) throw new AppError("Produto não encontrado", 404, "PRODUTO_NAO_ENCONTRADO");
    throw new AppError(
      `Estoque insuficiente: há ${existente.quantidadeEstoque} unidade(s) e a saída pedida foi de ${quantidade}`,
      422,
      "ESTOQUE_INSUFICIENTE",
    );
  }
}
