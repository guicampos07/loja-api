-- Schema da tabela de produtos (PostgreSQL)
CREATE TABLE IF NOT EXISTS produtos (
    id                  SERIAL PRIMARY KEY,
    nome                VARCHAR(120) NOT NULL,
    categoria           VARCHAR(60)  NOT NULL,
    tamanho             VARCHAR(10)  NOT NULL,
    cor                 VARCHAR(40)  NOT NULL,
    preco               NUMERIC(10, 2) NOT NULL CHECK (preco > 0),
    quantidade_estoque  INTEGER NOT NULL DEFAULT 0 CHECK (quantidade_estoque >= 0),
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos (categoria);
CREATE INDEX IF NOT EXISTS idx_produtos_tamanho   ON produtos (tamanho);
