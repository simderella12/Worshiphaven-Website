# How to add or edit an app in the Portuguese directory (/pt-br)

You can do all of this on the GitHub website. You don't need to install anything.

## Where things live

| What | Folder |
|---|---|
| One file per app | `pt-br-src/apps/` |
| One image per app (its icon) | `pt-br-src/icones/` |
| One file per category | `pt-br-src/categorias/` |
| One file per article | `pt-br-src/artigos/` |
| About / Advertise / Suggest pages | `pt-br-src/paginas/` |
| Contact email used on the pages | `pt-br-src/_data/site.js` |

## Add an app (about 5 minutes)

1. On GitHub, open the folder `pt-br-src/apps/` and click an existing app, e.g. `biblia-is.md`.
2. Copy its whole content.
3. Go back to the folder, click **Add file → Create new file**.
4. Name the file with the app's **slug**: lowercase, no accents, words separated by hyphens, ending in `.md`.
   Example: `harpa-crista.md`. The page will be at `worshiphaven.io/pt-br/app/harpa-crista`.
5. Paste and change the values (see the field list below). Keep the `---` lines at the top and bottom.
6. Upload the icon: open `pt-br-src/icones/`, click **Add file → Upload files**, and upload a square PNG named exactly like the slug, e.g. `harpa-crista.png`.
7. Click **Commit changes**. Choose **"Create a new branch"** if you want a preview first (recommended), or commit to `main` to publish directly.

Vercel rebuilds the site automatically in about a minute.

## The fields

```yaml
---
nome: "Harpa Cristã"                      # Name shown on the site
desenvolvedor: "Nome do desenvolvedor"    # As shown in the store
descricao: "Uma ou duas frases, com suas palavras."   # Don't copy the store text
categorias: [louvor-e-musica, oracao]     # Category file names, without .md
plataformas: [ios, android]               # ios, android, web
preco: "gratis"                           # gratis | gratis-com-compras | assinatura | pago | "" (unknown)
idiomas: [pt, en]                         # Language codes from the store. "pt" = Portuguese
app_store: "https://apps.apple.com/br/app/id123456789"   # or "" if none
google_play: "https://play.google.com/store/apps/details?id=..."   # or ""
site_oficial: "https://..."               # or ""
verificado_em: 2026-12-03                 # Date you last checked the store
patrocinado: false                        # true = shows the "Patrocinado" label everywhere
---
```

Rules of thumb:
- Always put text inside quotation marks `"..."`, especially when it contains a colon `:`.
- If you don't know a value, leave it empty (`""` or `[]`). The site will show "Não verificado".
- **Category names** you can use: `biblia`, `oracao`, `catolicos`, `devocionais`, `jogos-biblicos`, `criancas`, `louvor-e-musica`, `foco-e-bloqueio`, `ia-crista`, `namoro-cristao`.

## Mark an app as sponsored

Change `patrocinado: false` to `patrocinado: true`. The "Patrocinado" label then appears on its card and page, and its store links are marked as sponsored for Google, as Google requires.

## Publish an article

Articles start with `rascunho: true` (draft). Drafts appear only on preview links, never on the live site.
To publish, open the article file, change it to `rascunho: false`, and commit.

To show an app card inside an article, write `{% app "slug-of-the-app" %}` on its own line.

## If something goes wrong

If the site doesn't update after a change, the most likely cause is a typo in the file, such as a missing quotation mark.
Vercel then keeps the previous version online, so nothing breaks for visitors. Open the failed deployment in Vercel to see which file caused it, or ask Claude to fix it.
