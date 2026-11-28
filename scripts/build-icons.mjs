// Rasterise the logo and OG card with a Chromium (playwright-core).
// Usage: CHROME=/path/to/chrome node scripts/build-icons.mjs
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const svg = fs.readFileSync('public/favicon.svg', 'utf8')
const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<title>.*?<\/title>/, '')
const b = await chromium.launch({ executablePath: process.env.CHROME })
const page = await b.newPage()

async function png(html, w, h, out) {
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(`<html><body style="margin:0">${html}</body></html>`)
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } })
}
const icon = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}">${inner}</svg>`
// Maskable: full-bleed background, logo inside the 80% safe zone.
const maskable = (s) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}"><rect width="64" height="64" fill="#286983"/><g transform="translate(9.6 9.6) scale(.7)">${inner}</g></svg>`

for (const s of [16, 32, 48]) await png(icon(s), s, s, `/tmp/rm-ico-${s}.png`)
await png(icon(180).replace('rx="14"', 'rx="0"'), 180, 180, 'public/apple-touch-icon.png')
await png(icon(192), 192, 192, 'public/icon-192.png')
await png(icon(512), 512, 512, 'public/icon-512.png')
await png(maskable(512), 512, 512, 'public/icon-maskable-512.png')

const og = `
<div style="width:1200px;height:630px;box-sizing:border-box;padding:72px 80px;background:linear-gradient(135deg,#1f5469,#286983 55%,#907aa9);color:#fff;font-family:'Hiragino Sans','Noto Sans JP',system-ui,sans-serif;display:flex;justify-content:space-between;align-items:center">
  <div style="max-width:640px">
    <div style="display:flex;align-items:center;gap:20px">${icon(88)}<div style="font-size:52px;font-weight:800;letter-spacing:-1px">Rirekisho Maker</div></div>
    <div style="margin-top:28px;font-size:60px;font-weight:800;line-height:1.15">履歴書メーカー</div>
    <div style="margin-top:20px;font-size:30px;line-height:1.4;opacity:.92">Free Japanese resume &amp; CV builder<br>履歴書・職務経歴書・送付状を無料で作成</div>
  </div>
  <div style="width:300px;height:420px;background:#fff;border-radius:14px;box-shadow:0 30px 60px rgba(0,0,0,.25);padding:26px;box-sizing:border-box;color:#222;font-family:'Hiragino Mincho ProN',serif">
    <div style="display:flex;justify-content:space-between"><div style="font-size:28px;letter-spacing:10px">履歴書</div><div style="width:58px;height:76px;border:2px dashed #286983;border-radius:3px"></div></div>
    <div style="margin-top:12px;border:2px solid #222;height:62px"></div>
    <div style="margin-top:10px;border:2px solid #222;height:44px"></div>
    <div style="margin-top:10px;border:2px solid #222;height:150px;background:repeating-linear-gradient(#fff 0 24px,#bbb 24px 25px)"></div>
  </div>
</div>`
await png(og, 1200, 630, 'public/og.png')
await b.close()

// ICO with embedded PNG images (supported by every current browser).
const imgs = [16, 32, 48].map((s) => ({ s, d: fs.readFileSync(`/tmp/rm-ico-${s}.png`) }))
const head = Buffer.alloc(6 + 16 * imgs.length)
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4)
let off = head.length
imgs.forEach(({ s, d }, i) => {
  const o = 6 + i * 16
  head.writeUInt8(s, o); head.writeUInt8(s, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6)
  head.writeUInt32LE(d.length, o + 8); head.writeUInt32LE(off, o + 12); off += d.length
})
fs.writeFileSync('public/favicon.ico', Buffer.concat([head, ...imgs.map((x) => x.d)]))
console.log('icons done')
