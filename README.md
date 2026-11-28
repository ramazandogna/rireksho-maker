# Rirekisho Maker（履歴書メーカー）

Free, static web app for foreigners in Japan to create a 履歴書 (3 styles), 職務経歴書 and 送付状, downloaded as A4 vector PDFs. UI in 10 languages; documents are always Japanese.

- Nuxt 3 static generation (`nuxt generate`), Vue 3 + TypeScript, rei-kit (Rosé Pine palette), @nuxtjs/i18n
- PDFs drawn with pdf-lib in mm from pure layout functions (`lib/layout/*`). The form runs the same layout, so "fits / doesn't fit" matches the PDF exactly.
- Noto Serif JP (SIL OFL) subset to JIS X 0208, lazy-loaded on the preview step. Preview is the real PDF rendered with pdf.js.
- No backend. Data lives in localStorage, a JSON export, or the user's Google Drive appDataFolder.

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm generate   # static site in .output/public (also writes sitemap.xml / robots.txt)
pnpm typecheck
```

## Deploy (Vercel)

`vercel.json` already sets the build. Optional environment variables (set them for the build):

| Variable | Purpose |
| --- | --- |
| `NUXT_PUBLIC_SITE_URL` | Canonical origin, default `https://rirekisho-maker.vercel.app` (e.g. `https://rirekisho-maker.com`) |
| `NUXT_PUBLIC_GOOGLE_CLIENT_ID` | OAuth Web client ID for "Sign in with Google" (Drive `drive.appdata` scope). Without it, the Drive menu is hidden. Add your site origin to the client's *Authorized JavaScript origins*. |

## Regenerating assets

- Font: `pip install fonttools && python3 scripts/build-font.py NotoSerifJP[wght].ttf`
- Icons / OG image: `CHROME=/path/to/chrome node scripts/build-icons.mjs` (needs `playwright-core`)

`patches/@pdf-lib__fontkit@1.1.1.patch` makes fontkit write long `loca` offsets. Without it, subset CJK fonts lose glyphs in the PDF.

## License

Code: MIT. Font: SIL Open Font License 1.1 (`public/fonts/OFL.txt`).

Made by [Ramazan Dogan](https://github.com/ramazandogna)
