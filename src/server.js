import { createApp } from "./app.js";
import { criarRepository } from "./config/database.js";

const port = Number(process.env.PORT) || 3000;
const app = createApp(criarRepository());

app.listen(port, () => {
  console.log(`Loja API rodando em http://localhost:${port}`);
});
