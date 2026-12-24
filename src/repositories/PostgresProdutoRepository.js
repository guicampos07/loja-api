// Implementação PostgreSQL do repositório de produtos.
// Mesma interface da versão em memória; selecionada quando DATABASE_URL existe.
function mapearLinha(linha) {
  if (!linha) return null;
  return {
    id: linha.id,
    nome: linha.nome,
    categoria: linha.categoria,
    tamanho: linha.tamanho,
    cor: linha.cor,
    preco: Number(linha.preco),
    quantidadeEstoque: linha.quantidade_estoque,
    criadoEm: linha.criado_em,
    atualizadoEm: linha.atualizado_em,
  };
}

const COLUNAS = {
  nome: "nome",
  categoria: "categoria",
  tamanho: "tamanho",
  cor: "cor",
  preco: "preco",
  quantidadeEstoque: "quantidade_estoque",
};

export class PostgresProdutoRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create(dados) {
    const { rows } = await this.pool.query(
      `INSERT INTO produtos (nome, categoria, tamanho, cor, preco, quantidade_estoque)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [dados.nome, dados.categoria, dados.tamanho, dados.cor, dados.preco, dados.quantidadeEstoque],
    );
    return mapearLinha(rows[0]);
  }

  async findAll({ categoria, tamanho, busca } = {}) {
    const condicoes = [];
    const valores = [];
    if (categoria) { valores.push(categoria); condicoes.push(`categoria ILIKE $${valores.length}`); }
    if (tamanho) { valores.push(tamanho); condicoes.push(`tamanho ILIKE $${valores.length}`); }
    if (busca) { valores.push(`%${busca}%`); condicoes.push(`nome ILIKE $${valores.length}`); }
    const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";
    const { rows } = await this.pool.query(`SELECT * FROM produtos ${where} ORDER BY id`, valores);
    return rows.map(mapearLinha);
  }

  async findById(id) {
    const { rows } = await this.pool.query("SELECT * FROM produtos WHERE id = $1", [id]);
    return mapearLinha(rows[0]);
  }

  async update(id, dados) {
    const campos = Object.keys(dados).filter((c) => c in COLUNAS);
    if (campos.length === 0) return this.findById(id);
    const sets = campos.map((campo, i) => `${COLUNAS[campo]} = $${i + 2}`);
    const valores = [id, ...campos.map((campo) => dados[campo])];
    const { rows } = await this.pool.query(
      `UPDATE produtos SET ${sets.join(", ")}, atualizado_em = NOW() WHERE id = $1 RETURNING *`,
      valores,
    );
    return mapearLinha(rows[0]);
  }

  async delete(id) {
    const { rowCount } = await this.pool.query("DELETE FROM produtos WHERE id = $1", [id]);
    return rowCount > 0;
  }

  // UPDATE atômico: a condição no WHERE impede estoque negativo mesmo
  // com requisições simultâneas, sem precisar de transação manual.
  async adjustStock(id, delta) {
    const { rows } = await this.pool.query(
      `UPDATE produtos
       SET quantidade_estoque = quantidade_estoque + $2, atualizado_em = NOW()
       WHERE id = $1 AND quantidade_estoque + $2 >= 0
       RETURNING *`,
      [id, delta],
    );
    return mapearLinha(rows[0]);
  }
}
