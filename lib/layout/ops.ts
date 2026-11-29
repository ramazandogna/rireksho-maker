import { PT_TO_MM, fitBox, textWidth, wrapText, type BoxSpec, type FitResult, type Metrics } from '../text'

/**
 * A document is laid out into plain drawing operations (mm, origin top-left,
 * A4 portrait). Layout is pure and font-file free, so the form runs the very
 * same layout to report overflow; the PDF renderer only executes the ops.
 */
export type Op =
  | { t: 'text'; x: number; y: number; size: number; s: string }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; w: number; dash?: readonly [number, number] }
  | { t: 'rect'; x: number; y: number; w: number; h: number; lw: number; dash?: readonly [number, number]; fill?: number }
  | { t: 'image'; x: number; y: number; w: number; h: number; src: string }

export interface LayoutIssue {
  /** Field path in the profile, e.g. "motivation" or "history". */
  field: string
  used: number
  max: number
}

export interface DocLayout {
  pages: Op[][]
  issues: LayoutIssue[]
}

export const PAGE_W = 210
export const PAGE_H = 297

/** Border weights in pt: thick outer frame, thin inner rules, dotted furigana line. */
export const OUTER = 1.1
export const INNER = 0.4
export const DOT: readonly [number, number] = [0.5, 0.7]

export type Align = 'left' | 'center' | 'right'

export class Page {
  readonly ops: Op[] = []
  constructor(private readonly m: Metrics) {}

  width(s: string, size: number): number {
    return textWidth(s, this.m) * size * PT_TO_MM
  }

  /** Text whose baseline sits at y. `x` is the left, centre or right edge per align. */
  text(s: string, x: number, y: number, size: number, align: Align = 'left'): void {
    if (!s) return
    const w = this.width(s, size)
    const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x
    this.ops.push({ t: 'text', x: left, y, size, s })
  }

  /** Text vertically centred in the band [top, top+h]. */
  textMid(s: string, x: number, top: number, h: number, size: number, align: Align = 'left'): void {
    // Baseline offset for a CJK face: centre of the em box sits ~0.38em above the baseline.
    this.text(s, x, top + h / 2 + size * PT_TO_MM * 0.36, size, align)
  }

  /** Letter-spaced title, e.g. 履 歴 書. */
  spaced(s: string, x: number, y: number, size: number, gapEm: number): void {
    let cx = x
    for (const ch of s) {
      this.ops.push({ t: 'text', x: cx, y, size, s: ch })
      cx += this.width(ch, size) + gapEm * size * PT_TO_MM
    }
  }

  line(x1: number, y1: number, x2: number, y2: number, w = INNER, dash?: readonly [number, number]): void {
    this.ops.push(dash ? { t: 'line', x1, y1, x2, y2, w, dash } : { t: 'line', x1, y1, x2, y2, w })
  }

  hline(x1: number, x2: number, y: number, w = INNER, dash?: readonly [number, number]): void {
    this.line(x1, y, x2, y, w, dash)
  }

  vline(x: number, y1: number, y2: number, w = INNER): void {
    this.line(x, y1, x, y2, w)
  }

  rect(x: number, y: number, w: number, h: number, lw = OUTER, extra: { dash?: readonly [number, number]; fill?: number } = {}): void {
    this.ops.push({ t: 'rect', x, y, w, h, lw, ...extra })
  }

  image(src: string, x: number, y: number, w: number, h: number): void {
    this.ops.push({ t: 'image', x, y, w, h, src })
  }

  /**
   * Wrapped paragraph inside a box. Draws at most `box.maxLines` lines and
   * reports overflow through `issues` instead of drawing outside the box.
   */
  para(
    s: string,
    x: number,
    firstBaseline: number,
    lineH: number,
    box: BoxSpec,
    field: string,
    issues: LayoutIssue[],
  ): number {
    const r = fitBox(s, box, this.m)
    if (!r.fits) issues.push({ field, used: r.used, max: r.max })
    const k = r.sizePt / box.sizePt
    r.lines.slice(0, r.max).forEach((ln, i) => this.text(ln, x, firstBaseline + i * lineH * k, r.sizePt))
    return r.used
  }

  fit(s: string, box: BoxSpec): FitResult {
    return fitBox(s, box, this.m)
  }

  wrap(s: string, widthMm: number, size: number): string[] {
    return wrapText(s, widthMm / (size * PT_TO_MM), this.m)
  }
}

/** Lines that fit in a box of the given inner height. */
export function linesFor(heightMm: number, lineH: number): number {
  return Math.max(1, Math.floor((heightMm + 1e-6) / lineH))
}
