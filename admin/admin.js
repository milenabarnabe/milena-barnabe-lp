// Painel de edição dos links.
(() => {
  const $ = (id) => document.getElementById(id);
  let senha = sessionStorage.getItem("senha-painel") || "";
  let dados = null;
  let sujo = false;

  const novoId = () => "i" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const el = (tag, props = {}, ...filhos) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...filhos);
    return e;
  };
  const marcar = () => {
    sujo = true;
    $("status").textContent = "Alterações não salvas";
    $("status").className = "pendente";
  };

  function campo(rotulo, valor, aoMudar, opts = {}) {
    const input = el(opts.multilinha ? "textarea" : "input", {
      value: valor || "",
      placeholder: opts.dica || "",
      type: opts.tipo || "text",
      rows: 2,
    });
    if (opts.url) { input.inputMode = "url"; input.autocapitalize = "off"; input.spellcheck = false; }
    input.addEventListener("input", () => { aoMudar(input.value); marcar(); });
    return el("label", { className: "campo" }, el("span", { textContent: rotulo }), input);
  }

  function seletor(rotulo, valor, opcoes, aoMudar) {
    const s = el("select");
    Object.entries(opcoes).forEach(([k, v]) => s.append(el("option", { value: k, textContent: v, selected: k === valor })));
    s.addEventListener("change", () => { aoMudar(s.value); marcar(); desenhar(); });
    return el("label", { className: "campo" }, el("span", { textContent: rotulo }), s);
  }

  function desenharPerfil() {
    const c = $("campos-perfil");
    c.textContent = "";
    const p = dados.perfil;
    c.append(
      campo("Nome", p.nome, (v) => (p.nome = v)),
      campo("Descrição curta (abaixo do nome)", p.subtitulo, (v) => (p.subtitulo = v)),
      campo("Frase de boas-vindas", p.frase, (v) => (p.frase = v)),
      campo("Endereço (link) da foto — opcional", p.foto, (v) => (p.foto = v), { url: true, dica: "https://..." }),
    );
  }

  function mover(i, d) {
    const j = i + d;
    if (j < 0 || j >= dados.itens.length) return;
    [dados.itens[i], dados.itens[j]] = [dados.itens[j], dados.itens[i]];
    marcar();
    desenhar();
  }

  function desenhar() {
    const box = $("itens");
    box.textContent = "";
    dados.itens.forEach((it, i) => {
      const ehSecao = it.tipo === "secao";
      const card = el("article", { className: "item" + (ehSecao ? " secao" : "") + (it.ativo === false ? " oculto" : "") });
      const topo = el("div", { className: "item-topo" });
      const rotulo = el("span", { className: "etiqueta", textContent: ehSecao ? "Título de seção" : "Link" });
      if (!ehSecao) rotulo.dataset.tema = it.tema;
      const acoes = el("div", { className: "acoes" },
        el("button", { type: "button", textContent: "↑", title: "Subir", ariaLabel: "Subir", disabled: i === 0, onclick: () => mover(i, -1) }),
        el("button", { type: "button", textContent: "↓", title: "Descer", ariaLabel: "Descer", disabled: i === dados.itens.length - 1, onclick: () => mover(i, 1) }),
        el("button", { type: "button", textContent: it.ativo === false ? "Mostrar" : "Esconder", onclick: () => { it.ativo = it.ativo === false; marcar(); desenhar(); } }),
        el("button", { type: "button", className: "perigo", textContent: "Apagar", onclick: () => { if (confirm("Apagar este item?")) { dados.itens.splice(i, 1); marcar(); desenhar(); } } }),
      );
      topo.append(rotulo, acoes);
      card.append(topo);

      if (ehSecao) {
        card.append(campo("Título", it.titulo, (v) => (it.titulo = v), { dica: "Ex.: Meu curso" }));
      } else {
        card.append(
          campo("Título", it.titulo, (v) => (it.titulo = v), { dica: "Ex.: Grupo da turma" }),
          campo("Texto de apoio", it.descricao, (v) => (it.descricao = v), { dica: "Ex.: Avisos e novidades" }),
          campo("Endereço do link", it.url, (v) => (it.url = v), { url: true, dica: "https://..." }),
          campo("Texto do botão", it.botao, (v) => (it.botao = v), { dica: "Ex.: Entrar" }),
        );
        const linha = el("div", { className: "duas" },
          seletor("Cor", it.tema, TEMAS, (v) => (it.tema = v)),
          seletor("Ícone", it.icone, NOMES_ICONES, (v) => (it.icone = v)),
        );
        card.append(linha);
        if (it.url && !urlSegura(it.url)) card.append(el("p", { className: "erro", textContent: "Esse endereço não parece válido." }));
      }
      box.append(card);
    });
    if (!dados.itens.length) box.append(el("p", { className: "ajuda", textContent: "Nenhum item ainda. Adicione o primeiro link abaixo." }));
  }

  async function salvar() {
    const btn = $("salvar");
    btn.disabled = true;
    $("status").textContent = "Salvando…";
    try {
      const r = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": senha },
        body: JSON.stringify(dados),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro || "Erro ao salvar");
      dados = j.data;
      sujo = false;
      $("status").textContent = "Salvo! A página já está atualizada.";
      $("status").className = "ok";
      desenharPerfil();
      desenhar();
    } catch (e) {
      $("status").textContent = e.message;
      $("status").className = "erro";
    }
    btn.disabled = false;
  }

  async function entrar(pw) {
    const r = await fetch("/api/links", { headers: { "x-admin-password": pw }, cache: "no-store" });
    if (r.status === 401) throw new Error("Senha incorreta.");
    if (r.status === 503) throw new Error("O painel ainda não foi configurado na Vercel (veja o LEIA-ME).");
    if (!r.ok) throw new Error("Não foi possível conectar. Tente de novo.");
    const j = await r.json();
    senha = pw;
    sessionStorage.setItem("senha-painel", pw);
    const c = await carregarDados();
    dados = c.dados;
    $("entrada").hidden = true;
    $("painel").hidden = false;
    if (!j.configurado) {
      $("aviso").hidden = false;
      $("aviso").textContent = "O banco de dados ainda não está ligado: as alterações não serão salvas. Veja o LEIA-ME.";
    }
    desenharPerfil();
    desenhar();
  }

  $("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("erro-login").textContent = "";
    try { await entrar($("senha").value); }
    catch (err) { $("erro-login").textContent = err.message; }
  });
  $("add-link").addEventListener("click", () => {
    dados.itens.push({ id: novoId(), tipo: "link", titulo: "", descricao: "", botao: "Acessar", url: "", tema: "roxo", icone: "link", ativo: true });
    marcar(); desenhar();
    scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });
  $("add-secao").addEventListener("click", () => {
    dados.itens.push({ id: novoId(), tipo: "secao", titulo: "", ativo: true });
    marcar(); desenhar();
    scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });
  $("salvar").addEventListener("click", salvar);
  $("baixar").addEventListener("click", () => {
    const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" })), download: "links.json" });
    a.click();
  });
  addEventListener("beforeunload", (e) => { if (sujo) { e.preventDefault(); e.returnValue = ""; } });

  if (senha) entrar(senha).catch(() => sessionStorage.removeItem("senha-painel"));
})();
