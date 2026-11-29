import { ymIndex } from '../dates'
import type { License, Profile, YearMonth } from '../model'

/** One line of the 学歴・職歴 / 免許・資格 tables. */
export interface HistoryRow {
  date: YearMonth | null
  text: string
  align: 'left' | 'center' | 'right'
}

const byStart = <T>(get: (x: T) => YearMonth) => (a: T, b: T) =>
  (ymIndex(get(a)) ?? Infinity) - (ymIndex(get(b)) ?? Infinity)

/** 学歴 then 職歴, ending with 現在に至る (if employed) and a right-aligned 以上. */
export function historyRows(p: Profile): HistoryRow[] {
  const rows: HistoryRow[] = [{ date: null, text: '学歴', align: 'center' }]
  for (const s of [...p.schools].filter((s) => s.name.trim()).sort(byStart((s) => s.start))) {
    const name = [s.name.trim(), s.faculty.trim()].filter(Boolean).join('　')
    rows.push({ date: s.start, text: `${name}　入学`, align: 'left' })
    if (s.status === '在学中') rows.push({ date: null, text: `${name}　在学中`, align: 'left' })
    else rows.push({ date: s.end, text: `${name}　${s.status}`, align: 'left' })
  }

  rows.push({ date: null, text: '職歴', align: 'center' })
  const jobs = [...p.jobs].filter((j) => j.company.trim()).sort(byStart((j) => j.start))
  if (jobs.length === 0) rows.push({ date: null, text: 'なし', align: 'left' })
  for (const j of jobs) {
    const kind = j.employment === '正社員' ? '' : `（${j.employment}）`
    rows.push({ date: j.start, text: `${j.company.trim()}　入社${kind}`, align: 'left' })
    if (j.department.trim()) rows.push({ date: null, text: `　${j.department.trim()}`, align: 'left' })
    for (const ev of j.events) {
      if (ev.text.trim()) rows.push({ date: ev.date.y ? ev.date : null, text: `　${ev.text.trim()}`, align: 'left' })
    }
    if (!j.current) rows.push({ date: j.end, text: j.leaveReason, align: 'left' })
  }
  if (jobs.some((j) => j.current)) rows.push({ date: null, text: '現在に至る', align: 'left' })
  rows.push({ date: null, text: '以上', align: 'right' })
  return rows
}

export function licenseRows(list: readonly License[]): HistoryRow[] {
  const items = [...list].filter((l) => l.name.trim()).sort(byStart((l) => l.date))
  if (items.length === 0) return [{ date: null, text: '特になし', align: 'left' }]
  return items.map((l) => ({ date: l.date, text: l.name.trim(), align: 'left' as const }))
}
