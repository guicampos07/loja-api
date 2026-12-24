// Implementação em memória do repositório de produtos.
// Permite rodar e testar a API sem banco de dados.
// A interface (create, findAll, findById, update, delete, adjustStock)
// é a mesma da implementação PostgreSQL: o service não sabe qual está em uso.
export class InMemoryProdutoRepository {
  #produtos = new Map();
  #proximoId = 1;

  async create(dados) {
    const agora = new Date().toISOString();
    const produto = { id: this.#proximoId++, ...dados, criadoEm: agora, atualizadoEm: agora };
    this.#produtos.set(produto.id, produto);
    return { ...produto };
  }

  async findAll({ categoria, tamanho, busca } = {}) {
    let lista = [...this.#produtos.values()];
    if (categoria) lista = lista.filter((p) => p.categoria.toLowerCase() === categoria.toLowerCase());
    if (tamanho) lista = lista.filter((p) => p.tamanho.toLowerCase() === tamanho.toLowerCase());
    if (busca) lista = lista.filter((p) => p.nome.toLowerCase().includes(busca.toLowerCase()));
    return lista.sort((a, b) => a.id - b.id).map((p) => ({ ...p }));
  }

  async findById(id) {
    const produto = this.#produtos.get(id);
    return produto ? { ...produto } : null;
  }

  async update(id, dados) {
    const produto = this.#produtos.get(id);
    if (!produto) return null;
    Object.assign(produto, dados, { atualizadoEm: new Date().toISOString() });
    return { ...produto };
  }

  async delete(id) {
    return this.#produtos.delete(id);
  }

  // delta positivo = entrada, negativo = saída. Retorna null se não existir
  // ou se o estoque ficaria negativo (o service distingue os dois casos).
  async adjustStock(id, delta) {
    const produto = this.#produtos.get(id);
    if (!produto) return null;
    if (produto.quantidadeEstoque + delta < 0) return null;
    produto.quantidadeEstoque += delta;
    produto.atualizadoEm = new Date().toISOString();
    return { ...produto };
  }
}
