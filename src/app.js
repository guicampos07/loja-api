import express from "express";
import { ProdutoService } from "./services/ProdutoService.js";
import { ProdutoController } from "./controllers/ProdutoController.js";
import { criarRotasProdutos } from "./routes/produtos.routes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

// createApp recebe o repository por injeção de dependência:
// nos testes passamos o repositório em memória, em produção o PostgreSQL.
export function createApp(repository) {
  const app = express();
  app.use(express.json());

  app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const controller = new ProdutoController(new ProdutoService(repository));
  app.use("/produtos", criarRotasProdutos(controller));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
