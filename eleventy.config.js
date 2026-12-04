// Gera a seção /pt-br/ (guia de apps cristãos).
// As páginas antigas do site (home, /bibole/...) são copiadas sem nenhuma alteração.
const PRECOS = {
  "gratis": "Grátis",
  "gratis-com-compras": "Grátis com compras no app",
  "assinatura": "Assinatura",
  "pago": "Pago",
};
const PLATAFORMAS = { ios: "iPhone", android: "Android", web: "Web" };
const nomesIdiomas = new Intl.DisplayNames(["pt-BR"], { type: "language" });
let appsPorSlug = {};

const esc = (t = "") => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function cartao(a, noArtigo = false) {
  const d = a.data, slug = a.page.fileSlug;
  const selos = [];
  if (d.patrocinado) selos.push('<li class="selo selo-patrocinado">Patrocinado</li>');
  if (d.em_breve) selos.push('<li class="selo selo-breve">Em breve</li>');
  if ((d.idiomas || []).includes("pt")) selos.push('<li class="selo selo-pt">Em português</li>');
  if (d.preco) selos.push(`<li class="selo">${esc(PRECOS[d.preco])}</li>`);
  if ((d.plataformas || []).length) selos.push(`<li class="selo">${d.plataformas.map((p) => PLATAFORMAS[p] || p).join(" · ")}</li>`);
  const H = noArtigo ? "p" : "h3";
  return `<article class="cartao${d.patrocinado ? " cartao-patrocinado" : ""}">
<img class="icone" src="/pt-br/icones/${slug}.png" alt="" width="64" height="64" loading="lazy">
<div class="cartao-corpo">
<${H} class="cartao-nome"><a href="/pt-br/app/${slug}">${esc(d.nome)}</a></${H}>
${d.desenvolvedor ? `<p class="dev">${esc(d.desenvolvedor)}</p>` : ""}
<p class="desc">${esc(d.descricao)}</p>
<ul class="selos">${selos.join("")}</ul>
</div>
</article>`;
}

export default function (cfg) {
  // Arquivos existentes do site, copiados como estão
  for (const f of ["index.html", "bibole", "favicon.svg", "mvp-icon.png", "app-ads.txt", "robots.txt"]) {
    cfg.addPassthroughCopy({ [f]: f });
  }
  cfg.addPassthroughCopy({ "pt-br-src/icones": "pt-br/icones" });
  cfg.addPassthroughCopy({ "pt-br-src/estilo": "pt-br/estilo" });

  const porNome = (a, b) => a.data.nome.localeCompare(b.data.nome, "pt-BR");
  cfg.addCollection("apps", (api) => {
    const apps = api.getFilteredByGlob("pt-br-src/apps/*.md").sort(porNome);
    appsPorSlug = Object.fromEntries(apps.map((a) => [a.page.fileSlug, a]));
    return apps;
  });
  cfg.addCollection("categorias", (api) =>
    api.getFilteredByGlob("pt-br-src/categorias/*.md").sort((a, b) => (a.data.ordem ?? 99) - (b.data.ordem ?? 99)));
  // Em produção, rascunhos ficam fora de todas as listas (e a página não é gerada).
  const producao = process.env.VERCEL_ENV === "production";
  cfg.addCollection("artigos", (api) =>
    api.getFilteredByGlob("pt-br-src/artigos/*.md")
      .filter((a) => !(producao && a.data.rascunho))
      .sort((a, b) => (a.data.ordem ?? 99) - (b.data.ordem ?? 99)));
  cfg.addCollection("paginas", (api) => api.getFilteredByGlob("pt-br-src/paginas/*.md"));

  // URL limpa: /pt-br/app/x.html -> /pt-br/app/x ; /pt-br/index.html -> /pt-br
  cfg.addFilter("limpa", (url) => typeof url !== "string" ? "" : url.replace(/\/index\.html$/, "").replace(/\.html$/, "") || "/");
  cfg.addFilter("preco", (v) => PRECOS[v] || "Não verificado");
  cfg.addFilter("plataforma", (v) => PLATAFORMAS[v] || v);
  cfg.addFilter("idioma", (c) => { try { return nomesIdiomas.of(c); } catch { return c; } });
  cfg.addFilter("idiomasOrdenados", (lista = []) => {
    const unicos = [...new Set(lista)];
    return unicos.map((c) => { try { return nomesIdiomas.of(c); } catch { return c; } })
      .sort((a, b) => a.localeCompare(b, "pt-BR"));
  });
  cfg.addFilter("dataBR", (d) => {
    if (!d) return "";
    const dt = d instanceof Date ? d : new Date(d);
    return dt.toLocaleDateString("pt-BR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
  });
  cfg.addFilter("dataISO", (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10));
  cfg.addFilter("daCategoria", (apps, slug) => apps.filter((a) => (a.data.categorias || []).includes(slug)));
  cfg.addFilter("comApp", (artigos, slug) => artigos.filter((a) => (a.data.apps || []).includes(slug)));
  cfg.addFilter("daCategoriaArtigo", (artigos, slug) => artigos.filter((a) => (a.data.categorias || []).includes(slug)));
  cfg.addFilter("appsPorSlugs", (slugs = []) => slugs.map((s) => appsPorSlug[s]).filter(Boolean));
  cfg.addFilter("categoriaPorSlug", (cats, slug) => cats.find((c) => c.page.fileSlug === slug));
  cfg.addFilter("semEste", (lista, url) => lista.filter((x) => x.url !== url));
  cfg.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));

  // Cartão de app. Nos templates: {% cartao app %}. Nos artigos: {% app "slug-do-app" %}
  cfg.addShortcode("cartao", (a) => cartao(a));
  // Tabela-resumo nos artigos: {% resumo apps %}
  cfg.addShortcode("resumo", (slugs = []) => {
    const linhas = slugs.map((sl) => {
      const a = appsPorSlug[sl];
      if (!a) throw new Error(`Tabela cita um app que não existe: "${sl}"`);
      const d = a.data;
      const pt = !(d.idiomas || []).length ? "Não verificado" : d.idiomas.includes("pt") ? "Sim" : "Não listado";
      const android = d.em_breve ? "Em breve" : (d.plataformas || []).includes("android") ? "Sim" : "Não encontrado";
      return `<tr><th scope="row"><a href="/pt-br/app/${sl}">${esc(d.nome)}</a></th><td>${d.em_breve ? "Em breve" : esc(({ "gratis-com-compras": "Grátis + compras" })[d.preco] || PRECOS[d.preco] || "Não verificado")}</td><td>${android}</td><td>${pt}</td></tr>`;
    });
    return `<div class="tabela-rolagem"><table class="tabela-resumo"><caption>Resumo rápido (dados conferidos nas lojas)</caption><thead><tr><th scope="col">App</th><th scope="col">Preço</th><th scope="col">Android</th><th scope="col">Português</th></tr></thead><tbody>${linhas.join("")}</tbody></table></div>`;
  });
  cfg.addShortcode("app", (slug) => {
    const a = appsPorSlug[slug];
    if (!a) throw new Error(`Um artigo cita um app que não existe: "${slug}"`);
    return cartao(a, true);
  });

  return {
    dir: { input: "pt-br-src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["md", "njk"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
