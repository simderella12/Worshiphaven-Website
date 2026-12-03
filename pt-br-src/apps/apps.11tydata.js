// Configuração comum a todas as fichas de app. Não é preciso mexer aqui para adicionar um app.
const PRECO_SCHEMA = { "gratis": "0", "gratis-com-compras": "0" };
export default {
  layout: "app.njk",
  permalink: (d) => `pt-br/app/${d.page.fileSlug}.html`,
  eleventyComputed: {
    titulo: (d) => `${d.nome}: app cristão${(d.idiomas || []).includes("pt") ? " em português" : ""} | ${d.site.nome}`,
    descricao_meta: (d) => (d.descricao || "").slice(0, 155),
    migalhas: (d) => [{ nome: d.nome }],
    jsonld: (d) => {
      const url = `https://www.worshiphaven.io/pt-br/app/${d.page.fileSlug}`;
      const os = (d.plataformas || []).filter((p) => p !== "web").map((p) => ({ ios: "iOS", android: "Android" })[p]);
      const app = {
        "@context": "https://schema.org",
        "@type": (d.plataformas || []).includes("web") && !os.length ? "WebApplication" : "MobileApplication",
        name: d.nome,
        url,
        description: d.descricao,
        image: `https://www.worshiphaven.io/pt-br/icones/${d.page.fileSlug}.png`,
      };
      if (os.length) app.operatingSystem = os.join(", ");
      if (d.idiomas?.length) app.inLanguage = [...new Set(d.idiomas)];
      if (d.desenvolvedor) app.author = { "@type": "Organization", name: d.desenvolvedor };
      if (PRECO_SCHEMA[d.preco]) app.offers = { "@type": "Offer", price: PRECO_SCHEMA[d.preco], priceCurrency: "BRL" };
      const sameAs = [d.app_store, d.google_play].filter(Boolean);
      if (sameAs.length) app.sameAs = sameAs;
      return [app, {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: "https://www.worshiphaven.io/pt-br" },
          { "@type": "ListItem", position: 2, name: d.nome, item: url },
        ],
      }];
    },
  },
};
