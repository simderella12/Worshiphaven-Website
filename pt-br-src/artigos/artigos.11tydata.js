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
        publisher: { "@type": "Organization", name: "Worship Haven", url: BASE },
      }];
      if (d.apps?.length) blocos.push({
        "@context": "https://schema.org", "@type": "ItemList", name: d.nome,
        itemListElement: d.apps.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${BASE}/pt-br/app/${s}` })),
      });
      return blocos;
    },
  },
};
