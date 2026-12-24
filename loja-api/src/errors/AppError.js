// Erro de domínio com status HTTP, para o middleware de erros
// responder sempre no mesmo formato JSON.
export class AppError extends Error {
  constructor(message, statusCode = 400, code = "BAD_REQUEST", details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
