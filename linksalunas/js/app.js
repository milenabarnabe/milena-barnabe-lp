// Monta a página pública a partir dos dados salvos.
(async () => {
  const { dados } = await carregarDados();
  const p = dados.perfil || {};
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };

  document.title = p.nome || "Links";
  document.getElementById("nome").textContent = p.nome || "";
  document.getElementById("subtitulo").textContent = p.subtitulo || "";
  document.getElementById("frase").textContent = p.frase || "";
  if (p.foto) {
    const img = document.getElementById("foto");
    img.src = p.foto;
    img.alt = p.nome || "";
    img.hidden = false;
    img.onerror = () => (img.hidden = true);
  }

  const lista = document.getElementById("lista");
  lista.textContent = "";
  let n = 0;
  (dados.itens || []).forEach((it) => {
    if (it.ativo === false) return;
    if (it.tipo === "secao") {
      lista.append(el("h2", "secao", it.titulo));
      return;
    }
    const href = urlSegura(it.url);
    if (!href) return;
    const a = el("a", "cartao");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.dataset.tema = TEMAS[it.tema] ? it.tema : "roxo";
    a.style.setProperty("--i", n++);
    const ic = el("span", "ic");
    ic.innerHTML = icone(it.icone, 24);
    const txt = el("span", "txt");
    txt.append(el("strong", "", it.titulo));
    if (it.descricao) txt.append(el("small", "", it.descricao));
    if (it.botao) txt.append(el("span", "tag", it.botao));
    const seta = el("span", "seta");
    seta.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    a.append(ic, txt, seta);
    lista.append(a);
  });
  if (!n) lista.append(el("p", "vazio", "Em breve novos links por aqui."));
})();
