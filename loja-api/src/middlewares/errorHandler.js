import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

// Formato único de erro: { "error": { "code": "...", "message": "...", "details": [...] } }
export function notFound(req, res) {
  res.status(404).json({
    error: { code: "ROTA_NAO_ENCONTRADA", message: `Rota ${req.method} ${req.originalUrl} não encontrada` },
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(erro, req, res, next) {
  if (erro instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "VALIDACAO",
        message: "Dados inválidos",
        details: erro.issues.map((i) => ({ campo: i.path.join("."), mensagem: i.message })),
      },
    });
  }
  if (erro instanceof AppError) {
    return res.status(erro.statusCode).json({
      error: { code: erro.code, message: erro.message, ...(erro.details ? { details: erro.details } : {}) },
    });
  }
  if (erro.type === "entity.parse.failed") {
    return res.status(400).json({ error: { code: "JSON_INVALIDO", message: "Corpo da requisição não é um JSON válido" } });
  }
  console.error(erro);
  return res.status(500).json({ error: { code: "ERRO_INTERNO", message: "Erro interno do servidor" } });
}
