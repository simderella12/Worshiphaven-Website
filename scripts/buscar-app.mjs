// Uso (só para manutenção técnica):
//   node scripts/buscar-app.mjs <slug> <id-app-store|-> [pacote-google-play]
// Busca dados factuais nas lojas (nome, desenvolvedor, idiomas, preço, ícone)
// e cria pt-br-src/apps/<slug>.md. A descrição fica vazia para ser escrita à mão.
import fs from "node:fs";
import path from "node:path";

const [slug, appleId, playId] = process.argv.slice(2);
if (!slug) { console.error("Informe o slug."); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "pt-br-src/apps", `${slug}.md`);
const UA = { headers: { "User-Agent": "Mozilla/5.0" } };
const today = new Date().toISOString().slice(0, 10);
const data = { nome: "", desenvolvedor: "", plataformas: [], idiomas: [], preco: "", app_store: "", google_play: "", site: "" };
const notes = [];

if (appleId && appleId !== "-") {
  const r = (await (await fetch(`https://itunes.apple.com/lookup?id=${appleId}&country=br`)).json()).results[0];
  if (!r) throw new Error("App Store: não encontrado");
  data.nome = r.trackName;
  data.desenvolvedor = r.sellerName || r.artistName;
  data.app_store = `https://apps.apple.com/br/app/id${appleId}`;
  data.plataformas.push("ios");
  data.idiomas = (r.languageCodesISO2A || []).map((l) => l.toLowerCase());
  if (r.sellerUrl) data.site = r.sellerUrl;
  const html = await (await fetch(`https://apps.apple.com/br/app/id${appleId}`, UA)).text();
  const iap = html.match(new RegExp(`"adamId":"${appleId}","bundleId".{0,450}?"hasInAppPurchases":(true|false)`));
  if (r.price > 0) data.preco = "pago";
  else if (iap) data.preco = iap[1] === "true" ? "gratis-com-compras" : "gratis";
  else notes.push("preço/compras no app não verificado");
  const icon = await fetch(r.artworkUrl512.replace(/\/[^/]+$/, "/256x256bb.png"));
  fs.writeFileSync(path.join(root, "pt-br-src/icones", `${slug}.png`), Buffer.from(await icon.arrayBuffer()));
  console.error(`\n--- Descrição da loja (só referência, NÃO copiar) ---\n${(r.description || "").slice(0, 900)}\n`);
  console.error(`Gêneros: ${(r.genres || []).join(", ")} | Lançamento: ${r.releaseDate}`);
}
if (playId) {
  const res = await fetch(`https://play.google.com/store/apps/details?id=${playId}&hl=pt_BR&gl=BR`, UA);
  if (res.ok) {
    data.google_play = `https://play.google.com/store/apps/details?id=${playId}`;
    data.plataformas.push("android");
    const t = (await res.text()).match(/property="og:title" content="([^"]*)"/);
    console.error(`Google Play: ${t ? t[1] : "?"}`);
  } else notes.push(`Google Play ${playId}: não encontrado (${res.status})`);
}
const y = (v) => Array.isArray(v) ? `[${v.join(", ")}]` : (v === "" ? '""' : JSON.stringify(v));
const md = `---
nome: ${y(data.nome)}
desenvolvedor: ${y(data.desenvolvedor)}
descricao: ""
categorias: []
plataformas: ${y(data.plataformas)}
preco: ${y(data.preco)}
idiomas: ${y(data.idiomas)}
app_store: ${y(data.app_store)}
google_play: ${y(data.google_play)}
site_oficial: ${y(data.site)}
verificado_em: ${today}
patrocinado: false
---
`;
if (fs.existsSync(out)) { console.error(`Já existe: ${out} (não sobrescrito)`); console.log(md); }
else fs.writeFileSync(out, md);
if (notes.length) console.error("A REVISAR: " + notes.join("; "));
