import pg from "pg";
import { InMemoryProdutoRepository } from "../repositories/InMemoryProdutoRepository.js";
import { PostgresProdutoRepository } from "../repositories/PostgresProdutoRepository.js";

// Ponto único de decisão: com DATABASE_URL usa PostgreSQL,
// sem ela usa memória. O resto da aplicação não percebe a troca.
export function criarRepository() {
  if (process.env.DATABASE_URL) {
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
    return new PostgresProdutoRepository(pool);
  }
  return new InMemoryProdutoRepository();
}
