import {
  criarProdutoSchema,
  atualizarProdutoSchema,
  ajustarEstoqueSchema,
} from "../schemas/produto.schema.js";
import { AppError } from "../errors/AppError.js";

// Controller só traduz HTTP <-> service: lê parâmetros, valida a entrada
// com zod e define status/resposta. Nenhuma regra de negócio aqui.
function parseId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("ID inválido", 400, "ID_INVALIDO");
  }
  return id;
}

export class ProdutoController {
  constructor(service) {
    this.service = service;
  }

  listar = async (req, res, next) => {
    try {
      const { categoria, tamanho, busca } = req.query;
      const produtos = await this.service.listar({ categoria, tamanho, busca });
      res.json({ data: produtos, total: produtos.length });
    } catch (erro) { next(erro); }
  };

  buscarPorId = async (req, res, next) => {
    try {
      res.json({ data: await this.service.buscarPorId(parseId(req)) });
    } catch (erro) { next(erro); }
  };

  criar = async (req, res, next) => {
    try {
      const dados = criarProdutoSchema.parse(req.body);
      const produto = await this.service.criar(dados);
      res.status(201).json({ data: produto });
    } catch (erro) { next(erro); }
  };

  atualizar = async (req, res, next) => {
    try {
      const dados = atualizarProdutoSchema.parse(req.body);
      res.json({ data: await this.service.atualizar(parseId(req), dados) });
    } catch (erro) { next(erro); }
  };

  remover = async (req, res, next) => {
    try {
      await this.service.remover(parseId(req));
      res.status(204).send();
    } catch (erro) { next(erro); }
  };

  ajustarEstoque = async (req, res, next) => {
    try {
      const dados = ajustarEstoqueSchema.parse(req.body);
      res.json({ data: await this.service.ajustarEstoque(parseId(req), dados) });
    } catch (erro) { next(erro); }
  };
}
