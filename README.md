# Welcome to Fear City — Site da Crônica (v2)

Estrutura pronta para deploy estático + Serverless Function na Vercel (`fearcity.com.br`).

## Estrutura de Pastas

- `index.html` — Página inicial com marca d'água do crânio, fundo preto puro e grade 2x2
- `pages/` — `chronicle.html`, `chapter.html`, `history.html`, `characters.html`, `media.html`, `dice.html`
- `assets/css/style.css` — Sidebar fixa recolhível, marca d'água central, dossiês retrô e modal SHA-256
- `assets/js/` — `config.js`, `access.js`, `header.js`, `characters.js`, `chronicle.js`, `chapter.js`, `media.js`, `annotations.js`
- `assets/data/videos.json` — Catálogo das sessões do YouTube
- `assets/images/` — Inserir `fundo.png` e a subpasta `personagens/`
- `api/validate-key.js` — Vercel Serverless Function (`POST /api/validate-key`)
- `vercel.json` — Cabeçalhos de segurança e rotas

## Passos Antes do Deploy na Vercel

1. Copie `fundo.png` para `assets/images/fundo.png` e as fotos dos personagens para `assets/images/personagens/`.
2. Em `assets/js/config.js`, atualize `DICE_APP_URL` com a URL do aplicativo de dados.
3. Gere o hash SHA-256 exato de cada imagem-selo:
   - PowerShell: `Get-FileHash .\selo-jogador.png -Algorithm SHA256`
   - Linux/Bash: `sha256sum selo-jogador.png`
4. Na Vercel (Project Settings > Environment Variables), crie `FEARCITY_KEYS_JSON`:
   ```json
   [
     { "key": "HASH_SHA256_DA_IMAGEM", "role": "player", "characterId": "char-001", "codename": "Valentina Greco" },
     { "key": "CHAVE_EMERGENCIA_NARRADOR", "role": "storyteller", "characterId": "*", "codename": "Narrador" }
   ]
   ```
5. Conecte o domínio `fearcity.com.br` na Vercel e aponte o DNS no Registro.br (`A` -> `76.76.21.21` e `CNAME www` -> `cname.vercel-dns.com`).
