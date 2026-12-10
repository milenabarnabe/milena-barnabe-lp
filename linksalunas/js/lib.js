// Peças usadas pela página e pelo painel: ícones, temas e leitura/validação dos dados.
const ICONES = {
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
  book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v13"/>',
  crown: '<path d="M4 8l4 4 4-6 4 6 4-4-2 10H6z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 6h18v3H3zM12 6v14M12 6c-2-3-6-3-5 0M12 6c2-3 6-3 5 0"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
};
const NOMES_ICONES = {
  link: "Link", check: "Aluna / acesso", chat: "Conversa", doc: "Material", play: "Aula", book: "Livro",
  crown: "VIP", gift: "Bônus", star: "Estrela", calendar: "Agenda", video: "Vídeo", bag: "Loja",
};
const TEMAS = {
  roxo: "Roxo", verde: "Verde", dourado: "Dourado", rosa: "Rosa", azul: "Azul", laranja: "Laranja",
};

function icone(nome, tam = 30) {
  const d = ICONES[nome] || ICONES.link;
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

// Só deixa passar endereços seguros (nada de javascript:).
function urlSegura(u) {
  u = String(u || "").trim();
  if (!u) return "";
  if (/^(mailto:|tel:)/i.test(u)) return u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
  return /^https?:\/\//i.test(u) ? u : "";
}

async function carregarDados() {
  try {
    const r = await fetch("/api/links", { cache: "no-store" });
    if (r.ok) {
      const j = await r.json();
      if (j && j.data && Array.isArray(j.data.itens)) return { dados: j.data, origem: "servidor" };
    }
  } catch (_) {}
  const r = await fetch("/linksalunas/links.json", { cache: "no-store" });
  return { dados: await r.json(), origem: "arquivo" };
}
