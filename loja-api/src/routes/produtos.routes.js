import { Router } from "express";

export function criarRotasProdutos(controller) {
  const router = Router();
  router.get("/", controller.listar);
  router.post("/", controller.criar);
  router.get("/:id", controller.buscarPorId);
  router.put("/:id", controller.atualizar);
  router.patch("/:id", controller.atualizar);
  router.delete("/:id", controller.remover);
  router.patch("/:id/estoque", controller.ajustarEstoque);
  return router;
}
