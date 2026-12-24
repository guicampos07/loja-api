import { createApp } from "./app.js";
import { criarRepository } from "./config/database.js";

const port = Number(process.env.PORT) || 3000;
const repository = criarRepository();
const app = createApp(repository);

app.listen(port, () => {
  const modo = process.env.DATABASE_URL ? "PostgreSQL" : "memória (sem banco)";
  console.log(`loja-api rodando em http://localhost:${port} | persistência: ${modo}`);
});
