/**
 * Font metrics and line breaking shared by the form (fits / doesn't fit) and
 * the PDF renderer, so what the form accepts is exactly what the PDF draws.
 * Metrics come from public/fonts/metrics.json, generated from the same subset
 * font the PDF embeds (scripts/build-font.py).
 */

export interface Metrics {
  /** Characters the embedded font can draw. */
  has(ch: string): boolean
  /** Advance width in em. */
  width(ch: string): number
}

let cached: Promise<Metrics> | null = null

export function loadMetrics(): Promise<Metrics> {
  cached ??= fetch('/fonts/metrics.json')
    .then((r) => {
      if (!r.ok) throw new Error(`metrics ${r.status}`)
      return r.json() as Promise<{ chars: string; w: Record<string, number> }>
    })
    .then(({ chars, w }) => {
      const set = new Set(Array.from(chars))
      return {
        has: (ch) => ch === '\n' || set.has(ch),
        width: (ch) => w[ch] ?? 1,
      } satisfies Metrics
    })
    .catch((e) => {
      cached = null
      throw e
    })
  return cached
}

/** Unique characters the font cannot draw. */
export function missingGlyphs(text: string, m: Metrics): string[] {
  const out = new Set<string>()
  for (const ch of text) if (!m.has(ch)) out.add(ch)
  return [...out]
}

export function textWidth(s: string, m: Metrics): number {
  let w = 0
  for (const ch of s) w += m.width(ch)
  return w
}

// 行頭禁則: may not start a line.
const NO_START = new Set(Array.from('、。，．,.・：；:;？！?!ー－‐）)］]｝}〕〉》」』】〙〗’”ゝゞヽヾ々〻ぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵヶㇰㇱㇲㇳㇴㇵㇶㇷㇸㇹㇺㇻㇼㇽㇾㇿ〜～…‥％%'))
// 行末禁則: may not end a line.
const NO_END = new Set(Array.from('（(［[｛{〔〈《「『【〘〖‘“￥$＄#＃'))

const isWordChar = (ch: string) => /[A-Za-z0-9À-ſ@._\-+'/]/.test(ch)

/**
 * Break text into lines no wider than maxEm, honouring explicit newlines,
 * kinsoku (Japanese line-break rules, by pushing characters to the next line
 * rather than hanging them past the box) and Latin words.
 */
export function wrapText(text: string, maxEm: number, m: Metrics): string[] {
  const lines: string[] = []
  for (const para of text.replace(/\r\n?/g, '\n').split('\n')) {
    const chars = Array.from(para)
    if (chars.length === 0) {
      lines.push('')
      continue
    }
    let start = 0
    while (start < chars.length) {
      let w = 0
      let end = start
      while (end < chars.length && w + m.width(chars[end]!) <= maxEm + 1e-6) {
        w += m.width(chars[end]!)
        end++
      }
      if (end >= chars.length) {
        lines.push(chars.slice(start).join(''))
        break
      }
      if (end === start) end = start + 1 // a single glyph wider than the box
      let brk = end
      // Do not split a Latin word when a space is available earlier on the line.
      if (isWordChar(chars[brk]!) && isWordChar(chars[brk - 1]!)) {
        let b = brk - 1
        while (b > start && isWordChar(chars[b - 1]!)) b--
        if (b > start) brk = b
      }
      // Kinsoku: push back until the next line does not start with a forbidden
      // character and this one does not end with one.
      let guard = 0
      while (brk - 1 > start && (NO_START.has(chars[brk]!) || NO_END.has(chars[brk - 1]!)) && guard++ < 4) brk--
      lines.push(chars.slice(start, brk).join('').replace(/\s+$/, ''))
      start = brk
      while (start < chars.length && chars[start] === ' ') start++
    }
  }
  return lines
}

/** A rectangular text area: inner width in mm, font size in pt, line count. */
export interface BoxSpec {
  widthMm: number
  sizePt: number
  maxLines: number
  /** Smallest font size (pt) the box may shrink to before lines are dropped. */
  minPt?: number
}

export const PT_TO_MM = 25.4 / 72

export interface FitResult {
  lines: string[]
  used: number
  /** Line capacity at sizePt. */
  max: number
  /** Font size used (shrunk when box.minPt allows). */
  sizePt: number
  fits: boolean
  missing: string[]
}

export function fitBox(text: string, box: BoxSpec, m: Metrics): FitResult {
  const body = text.trim() ? text.trimEnd() : ''
  const at = (sizePt: number) => {
    const max = Math.floor(box.maxLines * box.sizePt / sizePt + 1e-6)
    const lines = body ? wrapText(body, box.widthMm / (sizePt * PT_TO_MM), m) : []
    return { lines, used: lines.length, max, sizePt, fits: lines.length <= max, missing: missingGlyphs(text, m) }
  }
  let r = at(box.sizePt)
  if (r.fits || box.minPt === undefined) return r
  for (let s = box.sizePt - 0.5; s >= box.minPt - 1e-6; s -= 0.5) {
    r = at(s)
    if (r.fits) return r
  }
  return r
}
