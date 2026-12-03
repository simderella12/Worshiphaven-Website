// Configurações gerais do guia. O e-mail de contato pode ser trocado aqui.
const ambiente = process.env.VERCEL_ENV || "local";
export default {
  nome: "Guia de Apps Cristãos",
  url: "https://www.worshiphaven.io",
  email: "hello@myvirtualpastor.com",
  // Em produção, os artigos marcados como rascunho NÃO são publicados.
  producao: ambiente === "production",
  ambiente,
  tema: process.env.TEMA || "a",
  analytics: ambiente !== "local",
  ano: new Date().getUTCFullYear(),
};
