import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

/** Draws the real generated PDF into canvases, so preview equals download. */

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export async function drawPdf(bytes: Uint8Array, host: HTMLElement, label: (n: number) => string): Promise<void> {
  // pdf.js transfers the buffer to its worker: hand it a copy.
  const task = pdfjs.getDocument({ data: bytes.slice() })
  const doc = await task.promise
  const width = host.clientWidth || 600
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const canvases: HTMLCanvasElement[] = []
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n)
    const base = page.getViewport({ scale: 1 })
    const vp = page.getViewport({ scale: (width / base.width) * dpr })
    const c = document.createElement('canvas')
    c.width = Math.floor(vp.width)
    c.height = Math.floor(vp.height)
    c.style.width = '100%'
    c.setAttribute('role', 'img')
    c.setAttribute('aria-label', label(n))
    c.className = 'block w-full rounded-sm bg-white shadow-(--shadow-card) ring-1 ring-hair'
    await page.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport: vp }).promise
    canvases.push(c)
  }
  host.replaceChildren(...canvases)
  await task.destroy()
}
