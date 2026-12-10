// Servidor local só para testar. Uso:  node dev-server.js
// Abre http://localhost:3000  (bio), /linksalunas e /admin. Não precisa de Vercel nem de banco.
// Senha do painel: a variável ADMIN_PASSWORD, ou "milenaadmin" se não definir.
// Os links salvos ficam no arquivo .dados-local.json (só no seu computador).
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORTA = process.env.PORT || 3000;
const ARQ = path.join(__dirname, ".dados-local.json");
const lerBanco = () => { try { return JSON.parse(fs.readFileSync(ARQ, "utf8")); } catch { return {}; } };

// mini "banco" que imita o Upstash, gravando em arquivo
const banco = http.createServer((q, r) => {
  let b = "";
  q.on("data", (d) => (b += d));
  q.on("end", () => {
    const [cmd, chave, valor] = JSON.parse(b);
    const dados = lerBanco();
    if (cmd === "SET") { dados[chave] = valor; fs.writeFileSync(ARQ, JSON.stringify(dados)); }
    r.end(JSON.stringify({ result: cmd === "SET" ? "OK" : dados[chave] ?? null }));
  });
});
banco.listen(0, "127.0.0.1", () => {
  process.env.KV_REST_API_URL = "http://127.0.0.1:" + banco.address().port;
  process.env.KV_REST_API_TOKEN = "local";
  process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "milenaadmin";
  const api = require("./api/links.js");

  const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpeg": "image/jpeg", ".webp": "image/webp" };
  http.createServer((q, r) => {
    const caminho = decodeURIComponent(q.url.split("?")[0]);
    if (caminho === "/api/links") {
      let b = "";
      q.on("data", (d) => (b += d));
      q.on("end", () => {
        try { q.body = b ? JSON.parse(b) : undefined; } catch { q.body = undefined; }
        r.status = (c) => ((r.statusCode = c), r);
        r.json = (o) => { r.setHeader("Content-Type", "application/json"); r.end(JSON.stringify(o)); };
        api(q, r);
      });
      return;
    }
    let f = path.join(__dirname, caminho);
    if (!f.startsWith(__dirname)) { r.statusCode = 403; return r.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
      if (!caminho.endsWith("/")) { r.writeHead(301, { Location: caminho + "/" }); return r.end(); }
      f = path.join(f, "index.html");
    }
    fs.readFile(f, (e, d) => {
      if (e) { r.statusCode = 404; return r.end("Não encontrado"); }
      r.setHeader("Content-Type", tipos[path.extname(f)] || "application/octet-stream");
      r.end(d);
    });
  }).listen(PORTA, () => {
    console.log("\nRodando em http://localhost:" + PORTA);
    console.log("  Bio:        http://localhost:" + PORTA + "/");
    console.log("  Links:      http://localhost:" + PORTA + "/linksalunas");
    console.log("  Painel:     http://localhost:" + PORTA + "/admin   (senha: " + process.env.ADMIN_PASSWORD + ")\n");
  });
});
