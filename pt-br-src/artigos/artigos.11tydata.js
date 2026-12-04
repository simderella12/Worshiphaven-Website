// Configuração comum aos artigos.
// "rascunho: true" no artigo = aparece só na prévia, nunca no site publicado.
const BASE = "https://www.worshiphaven.io";
const oculto = (d) => d.rascunho && d.site.producao;
export default {
  layout: "artigo.njk",
  eleventyComputed: {
    permalink: (d) => (oculto(d) ? false : `pt-br/artigos/${d.page.fileSlug}.html`),
    titulo: (d) => d.titulo_seo || `${d.nome} | ${d.site.nome}`,
    descricao_meta: (d) => d.descricao_seo,
    migalhas: (d) => [{ nome: "Artigos", url: "/pt-br#artigos" }, { nome: d.nome }],
    jsonld: (d) => {
      const url = `${BASE}/pt-br/artigos/${d.page.fileSlug}`;
      const blocos = [{
        "@context": "https://schema.org", "@type": "Article",
        headline: d.nome, inLanguage: "pt-BR", mainEntityOfPage: url,
        dateModified: d.atualizado_em instanceof Date ? d.atualizado_em.toISOString().slice(0, 10) : d.atualizado_em,
        description: d.descricao_seo,
        datePublished: d.publicado_em instanceof Date ? d.publicado_em.toISOString().slice(0, 10) : d.publicado_em,
        author: { "@type": "Organization", name: "Worship Haven", url: BASE },
        publisher: { "@type": "Organization", name: "Worship Haven", url: BASE },
        image: d.apps?.length ? `${BASE}/pt-br/icones/${d.apps[0]}.png` : undefined,
      }];
      if (d.apps?.length) blocos.push({
        "@context": "https://schema.org", "@type": "ItemList", name: d.nome,
        itemListElement: d.apps.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${BASE}/pt-br/app/${s}` })),
      });
      blocos.push({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${BASE}/pt-br` },
          { "@type": "ListItem", position: 2, name: d.nome, item: url },
        ],
      });
      return blocos;
    },
  },
};
