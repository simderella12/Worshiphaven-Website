export default {
  layout: "pagina.njk",
  permalink: (d) => `pt-br/${d.page.fileSlug}.html`,
  eleventyComputed: {
    titulo: (d) => `${d.nome} | ${d.site.nome}`,
    migalhas: (d) => [{ nome: d.nome }],
  },
};
