import type { YearMonth } from './model'

/** Era start dates (inclusive), newest first. */
const ERAS = [
  { name: '令和', start: [2019, 5, 1] },
  { name: '平成', start: [1989, 1, 8] },
  { name: '昭和', start: [1926, 12, 25] },
  { name: '大正', start: [1912, 7, 30] },
] as const

export type Era = 'western' | 'japanese'

function key(y: number, m: number, d: number): number {
  return y * 10000 + m * 100 + d
}

/** Japanese era for a calendar date, e.g. (2019,5,1) → { era: '令和', year: 1 }. */
export function toWareki(y: number, m: number, d = 1): { era: string; year: number } {
  const k = key(y, m, d)
  for (const e of ERAS) {
    if (k >= key(e.start[0], e.start[1], e.start[2])) return { era: e.name, year: y - e.start[0] + 1 }
  }
  return { era: '明治', year: y - 1867 }
}

export function warekiYear(y: number, m: number, d = 1): string {
  const w = toWareki(y, m, d)
  return `${w.era}${w.year === 1 ? '元' : w.year}`
}

export function parseISODate(s: string): { y: number; m: number; d: number } | null {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!r) return null
  const y = Number(r[1]), m = Number(r[2]), d = Number(r[3])
  const dt = new Date(Date.UTC(y, m - 1, d))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null
  return { y, m, d }
}

export function todayISO(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}

/** Year label for a history row: "2020" or "令和2". */
export function rowYear(ym: YearMonth, era: Era): string {
  if (ym.y == null) return ''
  return era === 'japanese' ? warekiYear(ym.y, ym.m ?? 1) : String(ym.y)
}

export function rowMonth(ym: YearMonth): string {
  return ym.m == null ? '' : String(ym.m)
}

/** "2025年 4月 1日" / "令和7年 4月 1日". */
export function formatDate(iso: string, era: Era): string {
  const p = parseISODate(iso)
  if (!p) return ''
  const y = era === 'japanese' ? warekiYear(p.y, p.m, p.d) : String(p.y)
  return `${y}年 ${p.m}月 ${p.d}日`
}

/** Full years between birth and a reference date (満年齢). */
export function ageAt(birthISO: string, refISO: string): number | null {
  const b = parseISODate(birthISO), r = parseISODate(refISO)
  if (!b || !r) return null
  let age = r.y - b.y
  if (r.m < b.m || (r.m === b.m && r.d < b.d)) age--
  return age >= 0 ? age : null
}

/** Months since epoch; null when incomplete. Used for ordering checks. */
export function ymIndex(ym: YearMonth): number | null {
  return ym.y == null || ym.m == null ? null : ym.y * 12 + (ym.m - 1)
}

export function ymFromISO(iso: string): YearMonth {
  const p = parseISODate(iso)
  return p ? { y: p.y, m: p.m } : { y: null, m: null }
}

/** "2018年4月" style, for 職務経歴書 periods. */
export function formatYM(ym: YearMonth, era: Era): string {
  if (ym.y == null || ym.m == null) return ''
  return `${rowYear(ym, era)}年${ym.m}月`
}
