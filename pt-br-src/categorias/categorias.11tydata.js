// Configuração comum às páginas de categoria.
const BASE = "https://www.worshiphaven.io";
export default {
  layout: "categoria.njk",
  permalink: (d) => `pt-br/categoria/${d.page.fileSlug}.html`,
  eleventyComputed: {
    titulo: (d) => d.titulo_seo || `Apps de ${d.nome} em português | ${d.site.nome}`,
    descricao_meta: (d) => d.descricao_seo,
    migalhas: (d) => [{ nome: d.nome }],
    jsonld: (d) => {
      const slug = d.page.fileSlug;
      const apps = (d.collections.apps || []).filter((a) => (a.data.categorias || []).includes(slug));
      return [{
        "@context": "https://schema.org", "@type": "ItemList",
        name: `Apps de ${d.nome}`,
        itemListElement: apps.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${BASE}/pt-br/app/${a.page.fileSlug}`, name: a.data.nome })),
      }, {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${BASE}/pt-br` },
          { "@type": "ListItem", position: 2, name: d.nome, item: `${BASE}/pt-br/categoria/${slug}` },
        ],
      }];
    },
  },
};
