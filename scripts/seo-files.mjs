// Writes public/sitemap.xml (with hreflang alternates) and public/robots.txt
// from i18n/locales.config.ts. Runs before every build.
import fs from 'node:fs'

const src = fs.readFileSync('i18n/locales.config.ts', 'utf8')
const locales = [...src.matchAll(/code: '(\w+)', language: '([\w-]+)'/g)].map((m) => ({ code: m[1], language: m[2] }))
const pages = JSON.parse(src.match(/PAGES = (\[[^\]]*\])/)[1].replace(/'/g, '"'))
const site = (process.env.NUXT_PUBLIC_SITE_URL || 'https://rirekisho-maker.vercel.app').replace(/\/$/, '')
const DEFAULT = 'en'

const url = (code, page) => {
  const prefix = code === DEFAULT ? '' : `/${code}`
  const path = `${prefix}${page === '/' ? '' : page}`
  return `${site}${path || '/'}`
}
const today = new Date().toISOString().slice(0, 10)
const entries = pages.flatMap((page) =>
  locales.map((l) => {
    const alts = locales
      .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.language}" href="${url(a.code, page)}"/>`)
      .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${url(DEFAULT, page)}"/>`)
      .join('\n')
    return `  <url>\n    <loc>${url(l.code, page)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${page === '/' ? '1.0' : '0.8'}</priority>\n${alts}\n  </url>`
  }),
)
fs.writeFileSync(
  'public/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
)
fs.writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
console.log(`sitemap: ${entries.length} urls`)
