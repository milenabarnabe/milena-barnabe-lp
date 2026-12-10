// Guarda e entrega os links. Os dados ficam no Upstash Redis (integração gratuita da Vercel).
// Variáveis de ambiente: ADMIN_PASSWORD + (KV_REST_API_URL e KV_REST_API_TOKEN) ou (UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN).
const crypto = require("crypto");

const URL_DB = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN_DB = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const CHAVE = "links_data";
const TEMAS = ["roxo", "verde", "dourado", "rosa", "azul", "laranja"];

const igual = (a, b) => {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};
const texto = (v, max) => String(v == null ? "" : v).slice(0, max);
const urlOk = (u) => {
  u = texto(u, 2000).trim();
  if (!u) return "";
  if (/^(mailto:|tel:)/i.test(u)) return u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
  return /^https?:\/\//i.test(u) ? u : "";
};

function limpar(d) {
  if (!d || !Array.isArray(d.itens)) throw new Error("Dados inválidos");
  const p = d.perfil || {};
  return {
    perfil: {
      nome: texto(p.nome, 80),
      subtitulo: texto(p.subtitulo, 120),
      frase: texto(p.frase, 160),
      foto: urlOk(p.foto),
    },
    itens: d.itens.slice(0, 100).map((it, i) => {
      const base = { id: texto(it.id || "i" + i, 40), ativo: it.ativo !== false };
      if (it.tipo === "secao") return { ...base, tipo: "secao", titulo: texto(it.titulo, 80) };
      return {
        ...base,
        tipo: "link",
        titulo: texto(it.titulo, 80),
        descricao: texto(it.descricao, 200),
        botao: texto(it.botao, 40),
        url: urlOk(it.url),
        tema: TEMAS.includes(it.tema) ? it.tema : "roxo",
        icone: texto(it.icone || "link", 20),
      };
    }),
  };
}

const db = (cmd) =>
  fetch(URL_DB, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN_DB, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  }).then((r) => r.json());

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const configurado = Boolean(URL_DB && TOKEN_DB && process.env.ADMIN_PASSWORD);

  if (req.method === "GET") {
    const ehAdmin = req.headers["x-admin-password"];
    if (ehAdmin !== undefined) {
      if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ erro: "Senha do painel não configurada" });
      if (!igual(ehAdmin, process.env.ADMIN_PASSWORD)) return res.status(401).json({ erro: "Senha incorreta" });
    }
    if (!URL_DB || !TOKEN_DB) return res.status(200).json({ data: null, configurado });
    try {
      const r = await db(["GET", CHAVE]);
      return res.status(200).json({ data: r.result ? JSON.parse(r.result) : null, configurado });
    } catch (e) {
      return res.status(200).json({ data: null, configurado });
    }
  }

  if (req.method === "POST") {
    if (!configurado) return res.status(503).json({ erro: "Painel ainda não configurado na Vercel" });
    if (!igual(req.headers["x-admin-password"] || "", process.env.ADMIN_PASSWORD))
      return res.status(401).json({ erro: "Senha incorreta" });
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const dados = limpar(body);
      const r = await db(["SET", CHAVE, JSON.stringify(dados)]);
      if (r.error) throw new Error(r.error);
      return res.status(200).json({ ok: true, data: dados });
    } catch (e) {
      return res.status(400).json({ erro: "Não foi possível salvar: " + e.message });
    }
  }

  res.setHeader("Allow", "GET, POST");
  res.status(405).json({ erro: "Método não permitido" });
};
