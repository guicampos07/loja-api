import { z } from "zod";

// Validação na borda da API: nada inválido chega ao service.
export const criarProdutoSchema = z.object({
  nome: z.string().trim().min(2, "nome deve ter pelo menos 2 caracteres").max(120),
  categoria: z.string().trim().min(2).max(60),
  tamanho: z.string().trim().min(1).max(10), // PP, P, M, G, GG ou numeração (36, 38, 40...)
  cor: z.string().trim().min(2).max(40),
  preco: z.number().positive("preco deve ser maior que zero"),
  quantidadeEstoque: z.number().int().min(0).default(0),
});

export const atualizarProdutoSchema = criarProdutoSchema.partial().refine(
  (dados) => Object.keys(dados).length > 0,
  { message: "informe pelo menos um campo para atualizar" },
);

export const ajustarEstoqueSchema = z.object({
  tipo: z.enum(["entrada", "saida"]),
  quantidade: z.number().int().positive("quantidade deve ser um inteiro positivo"),
});
