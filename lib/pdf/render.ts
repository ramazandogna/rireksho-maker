import fontkit from '@pdf-lib/fontkit'
import { LineCapStyle, PDFDocument, grayscale, rgb } from 'pdf-lib'
import { PAGE_H, PAGE_W, type DocLayout } from '../layout/ops'

/** Executes layout ops with pdf-lib. Loaded only on the preview step. */

const MM = 72 / 25.4
const INK = rgb(0, 0, 0)

let fontBytes: Promise<ArrayBuffer> | null = null
function loadFont(): Promise<ArrayBuffer> {
  fontBytes ??= fetch('/fonts/NotoSerifJP-JIS.ttf')
    .then((r) => {
      if (!r.ok) throw new Error(`font ${r.status}`)
      return r.arrayBuffer()
    })
    .catch((e) => {
      fontBytes = null
      throw e
    })
  return fontBytes
}

function dataUrlBytes(src: string): Uint8Array {
  const b64 = src.slice(src.indexOf(',') + 1)
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export async function renderPdf(layout: DocLayout, meta: { title: string; author: string }): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  const font = await doc.embedFont(await loadFont(), { subset: true })
  doc.setTitle(meta.title)
  doc.setAuthor(meta.author)
  doc.setCreator('Rirekisho Maker')
  doc.setProducer('Rirekisho Maker (pdf-lib)')
  doc.setLanguage('ja-JP')
  const now = new Date()
  doc.setCreationDate(now)
  doc.setModificationDate(now)

  const images = new Map<string, Awaited<ReturnType<typeof doc.embedJpg>>>()
  const H = PAGE_H * MM

  for (const ops of layout.pages) {
    const page = doc.addPage([PAGE_W * MM, H])
    for (const op of ops) {
      switch (op.t) {
        case 'text':
          page.drawText(op.s, { x: op.x * MM, y: H - op.y * MM, size: op.size, font, color: INK })
          break
        case 'line':
          page.drawLine({
            start: { x: op.x1 * MM, y: H - op.y1 * MM },
            end: { x: op.x2 * MM, y: H - op.y2 * MM },
            thickness: op.w,
            color: INK,
            ...(op.dash ? { dashArray: [op.dash[0] * MM, op.dash[1] * MM], lineCap: LineCapStyle.Round } : {}),
          })
          break
        case 'rect':
          page.drawRectangle({
            x: op.x * MM,
            y: H - (op.y + op.h) * MM,
            width: op.w * MM,
            height: op.h * MM,
            borderWidth: op.lw,
            borderColor: INK,
            ...(op.fill != null ? { color: grayscale(op.fill) } : {}),
            ...(op.dash ? { borderDashArray: [op.dash[0] * MM, op.dash[1] * MM] } : {}),
          })
          break
        case 'image': {
          let img = images.get(op.src)
          if (!img) {
            img = await doc.embedJpg(dataUrlBytes(op.src))
            images.set(op.src, img)
          }
          page.drawImage(img, { x: op.x * MM, y: H - (op.y + op.h) * MM, width: op.w * MM, height: op.h * MM })
          break
        }
      }
    }
  }
  return doc.save()
}
