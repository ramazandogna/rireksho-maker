You are the lead (Claude Opus). Build a fast, elegant, SEO-first static web app that lets foreigners in Japan create standard Japanese job-application documents and download them as pixel-perfect PDFs. Ship the full product in one pass. Do NOT write tests.

## Team (token-efficient)
You orchestrate and make every final decision. Spawn subagents only when needed, with the cheapest model that fits, short briefs, and short replies:
- Research (Haiku/Sonnet): collect exact standards for each document (JIS Z 8303 / MHLW 2021 履歴書 model, common 職務経歴書 and 送付状 conventions): A4 sizes in mm, row heights, column widths, border weights, dotted furigana lines, photo 30x40 mm, font conventions (明朝体), date formats (西暦/和暦), section order. Return a compact spec JSON, no prose.
- SEO expert (Sonnet): name, keywords, metadata, structured data, multilingual SEO.
- Designer + UI/UX expert (Sonnet): logo, layout, flows, motion, input guarding.
Do not re-ask agents for things already decided. Keep all agent outputs short.

## Stack
Nuxt 3 with full static generation (nuxi generate, prerender all locale routes), Vue 3 + TypeScript, rei-kit (pnpm add rei-kit) for ALL UI components, colors, tokens and the mobile shell (mobile + desktop responsive), @nuxtjs/i18n, pdf-lib + @pdf-lib/fontkit, pdfjs-dist (preview), zod. Deploy on Vercel as static output. No own backend, no API routes, no AI at runtime.

## Documents (built strictly from the research spec)
1. 履歴書 with style picker (2-3 styles, each with a one-line "use when"):
   - JIS standard (general full-time)
   - Foreign-applicant style (adds 国籍, 在留資格, 専門分野/語学/PCスキル, 自己PR, 志望動機, 最寄り駅)
   - Part-time (アルバイト) simplified
2. 職務経歴書 (career summary, history per company, skills, 自己PR, right-aligned 以上)
3. 送付状 (optional cover letter, standard business layout)
One shared data model: data entered once feeds all documents.

## PDF rules (zero errors, Japanese standard)
- Draw vectors with pdf-lib in mm (A4 portrait), selectable text. No html2canvas, no window.print.
- Embed Noto Serif JP (Mincho, OFL), subset to JIS X 0208 + ASCII + fullwidth, served from /public, lazy-loaded only on the PDF step.
- Preview = the real generated PDF via pdfjs, identical to the download.
- Thick outer borders, thin inner, dotted furigana separators, centered 学歴/職歴 header rows, right-aligned 以上, year/month centered. 西暦 default, 和暦 toggle with correct era conversion in code.
- Manual text wrapping with font width measurement and kinsoku rules.
- Prevent broken layouts in the UI, not after: per-field character and line limits that match the box size, live "fits / doesn't fit" indicator, missing-glyph detection, required-field and date-order checks (start before end, graduation after enrollment), photo crop locked to 3:4. Download is disabled until the document is valid.

## UX
- Landing: pick document > pick style (visual cards) > short step wizard > preview > download. After one document, offer the next one prefilled.
- Very little text. Each field has a one-line hint (e.g. "Skip high school if it was not in Japan"; start/end dates).
- Simple Japanese example sentences (N5-N3 level) for 自己PR/志望動機, insertable and editable.
- Smooth transitions, instant feel, clean modern look using rei-kit colors.

## Languages
UI locales: ja, en, ko, zh, tr, mn, ne, hi, fr, it. Default = browser language (fallback en). Documents themselves are always Japanese. Locale switcher in header.

## Save progress (optional, no backend)
A) Autosave to localStorage + "Download my data (JSON)" / "Load from JSON".
C) Optional "Sign in with Google" (Google Identity Services, client-side) storing the JSON in the user's Drive appDataFolder (scope drive.appdata): Sign in, Save, Load, Sign out. No server code. Photo stored as compressed JPEG <=100 KB.
Short privacy note: data stays in the browser or the user's own Drive.

## Brand & SEO
- SEO agent picks a short, memorable, SEO-friendly name and domain idea (target queries like 履歴書 作成, 職務経歴書 作成, rirekisho maker, Japanese resume maker). Designer draws an SVG logo + favicon set (SVG, ICO, apple-touch, maskable PWA icons), named and titled for SEO.
- Per-locale routes, hreflang, canonical, localized title/description, Open Graph/Twitter images, sitemap.xml, robots.txt, JSON-LD (WebApplication, FAQPage, HowTo), semantic HTML, a11y.
- Performance: static HTML, minimal JS on landing, code-split PDF/font/pdfjs, optimized images, preload critical CSS. Target Lighthouse 95+ on all categories.

Brand name is fixed: "Rirekisho Maker" (ja: 履歴書メーカー). Primary domain rirekisho-maker.com; but we use to deploy vercel and free domain Vercel project name rirekisho-maker. SEO agent must NOT rename; it writes titles/descriptions/H1 per locale around this name, e.g. EN "Rirekisho Maker – Free Japanese Resume & CV Builder (履歴書)", JA "履歴書メーカー｜外国人向け 履歴書・職務経歴書を無料で作成 | Rirekisho Maker". Designer draws the logo for this name.

## Footer (always English)
"Made by Ramazan Dogan" linking to https://github.com/ramazandogna
"Issues & suggestions: doganrmzn40[ @ ]gmail[ . ]com" as plain non-clickable text (no mailto, anti-bot).

## Output rules
Write files directly, never paste code into chat. Reply in Turkish, max 6 lines: done / blocked / what you need from me.