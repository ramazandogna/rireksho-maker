import { formatDate, formatYM, todayISO, ymIndex } from '../dates'
import type { Job, Profile } from '../model'
import { fitBox, type BoxSpec, type Metrics } from '../text'
import { INNER, Page, type DocLayout, type LayoutIssue } from './ops'

/**
 * 職務経歴書: free-form A4, flowing over at most MAX_PAGES pages, written in
 * the common 編年体 (chronological) order: summary, history per company,
 * skills, licences, self-PR, then a right-aligned 以上.
 */

const X0 = 20
const X1 = 190
const CW = X1 - X0
const TOP = 20
const BOTTOM = 280
const MAX_PAGES = 3
const SZ = 10
const LH = 5.6
const PAD = 3

export const SHOKUMU_BOXES: Record<string, BoxSpec> = {
  'career.summary': { widthMm: CW, sizePt: SZ, maxLines: 8 },
  'career.skills': { widthMm: CW, sizePt: SZ, maxLines: 12 },
  'career.projects': { widthMm: CW, sizePt: SZ, maxLines: 12 },
  'career.selfPR': { widthMm: CW, sizePt: SZ, maxLines: 16 },
  duties: { widthMm: CW - PAD * 2, sizePt: SZ, maxLines: 22 },
  business: { widthMm: CW - PAD * 2 - 60, sizePt: 9, maxLines: 1 },
}

class Flow {
  pages: Page[] = []
  y = TOP
  constructor(private readonly m: Metrics) {
    this.newPage()
  }
  get pg(): Page {
    return this.pages[this.pages.length - 1]!
  }
  newPage(): void {
    this.pages.push(new Page(this.m))
    this.y = TOP
  }
  /** Start a new page unless `h` mm still fit. Returns true if it broke. */
  need(h: number): boolean {
    if (this.y + h <= BOTTOM) return false
    this.newPage()
    return true
  }
}

function heading(f: Flow, title: string): void {
  f.need(9 + LH * 2)
  f.y += 4
  f.pg.text(`■ ${title}`, X0, f.y + 4, 11)
  f.y += 6
  f.pg.hline(X0, X1, f.y, INNER)
  f.y += 2
}

function paragraph(f: Flow, lines: string[], x = X0, size = SZ): void {
  for (const ln of lines) {
    f.need(LH)
    f.pg.text(ln, x, f.y + LH - 1.4, size)
    f.y += LH
  }
}

function fitted(text: string, box: BoxSpec, field: string, m: Metrics, issues: LayoutIssue[]): string[] {
  const r = fitBox(text, box, m)
  if (!r.fits) issues.push({ field, used: r.used, max: r.max })
  return r.lines.slice(0, box.maxLines)
}

function jobBlock(f: Flow, j: Job, i: number, p: Profile, m: Metrics, issues: LayoutIssue[]): void {
  const period = `${formatYM(j.start, p.era)}～${j.current ? '現在' : formatYM(j.end, p.era)}`
  const duties = fitted(j.duties, SHOKUMU_BOXES.duties!, `jobs.${i}.duties`, m, issues)
  const info: string[] = []
  if (j.business.trim()) info.push(`事業内容：${j.business.trim()}`)
  if (j.employees.trim()) info.push(`従業員数：${j.employees.trim()}名`)
  const sub = [info.join('　'), j.department.trim() ? `所属：${j.department.trim()}` : ''].filter(Boolean)

  const headH = 8
  f.need(headH + LH * Math.min(3, sub.length + duties.length + 1))
  f.y += 2
  f.pg.rect(X0, f.y, CW, headH, INNER, { fill: 0.93 })
  f.pg.textMid(period, X0 + PAD, f.y, headH, SZ)
  f.pg.textMid(j.company.trim(), X0 + PAD + f.pg.width(period, SZ) + 5, f.y, headH, SZ + 0.5)
  f.pg.textMid(`雇用形態：${j.employment}`, X1 - PAD, f.y, headH, 9, 'right')
  f.y += headH

  let segStart = f.y
  const close = () => {
    f.pg.rect(X0, segStart, CW, f.y - segStart + 1.5, INNER)
  }
  const line = (s: string, size: number) => {
    if (f.y + LH > BOTTOM) {
      close()
      f.newPage()
      segStart = f.y
    }
    f.pg.text(s, X0 + PAD, f.y + LH - 0.6, size)
    f.y += LH
  }
  for (const s of sub) line(s, 9)
  if (sub.length && duties.length) f.y += 1
  for (const s of duties) line(s, SZ)
  if (!sub.length && !duties.length) f.y += LH
  close()
  f.y += 1.5
}

export function layoutShokumu(p: Profile, m: Metrics): DocLayout {
  const issues: LayoutIssue[] = []
  const f = new Flow(m)
  const pg = f.pg
  const name = [p.person.familyName, p.person.givenName].filter(Boolean).join(' ')

  pg.spaced('職務経歴書', 105 - 30, TOP + 6, 16, 0.6)
  pg.text(`${formatDate(p.docDate || todayISO(), p.era).replace(/ /g, '')}現在`, X1, TOP + 15, 10, 'right')
  pg.text(`氏名　${name}`, X1, TOP + 21, 10.5, 'right')
  f.y = TOP + 25

  const summary = fitted(p.career.summary, SHOKUMU_BOXES['career.summary']!, 'career.summary', m, issues)
  if (summary.length) {
    heading(f, '職務要約')
    paragraph(f, summary)
  }

  const jobs = p.jobs
    .map((j, i) => ({ j, i }))
    .filter(({ j }) => j.company.trim())
    .sort((a, b) => (ymIndex(a.j.start) ?? 0) - (ymIndex(b.j.start) ?? 0))
  if (jobs.length) {
    heading(f, '職務経歴')
    for (const { j, i } of jobs) jobBlock(f, j, i, p, m, issues)
  }

  const projects = fitted(p.career.projects, SHOKUMU_BOXES['career.projects']!, 'career.projects', m, issues)
  if (projects.length) {
    heading(f, '個人開発・ポートフォリオ')
    paragraph(f, projects)
  }

  const skills = fitted(p.career.skills, SHOKUMU_BOXES['career.skills']!, 'career.skills', m, issues)
  if (skills.length) {
    heading(f, '活かせる経験・知識・技術')
    paragraph(f, skills)
  }

  const extra: string[] = []
  if (p.skills.languages.trim()) extra.push(`語学：${p.skills.languages.trim()}`)
  if (p.skills.pc.trim()) extra.push(`PC：${p.skills.pc.trim()}`)
  if (extra.length) {
    heading(f, '語学・PCスキル')
    paragraph(f, extra.flatMap((s) => pg.wrap(s, CW, SZ)))
  }

  const lic = p.licenses.filter((l) => l.name.trim()).sort((a, b) => (ymIndex(a.date) ?? 0) - (ymIndex(b.date) ?? 0))
  if (lic.length) {
    heading(f, '資格')
    for (const l of lic) {
      f.need(LH)
      f.pg.text(formatYM(l.date, p.era), X0, f.y + LH - 1.4, SZ)
      f.pg.text(l.name.trim(), X0 + 32, f.y + LH - 1.4, SZ)
      f.y += LH
    }
  }

  const pr = fitted(p.career.selfPR || p.selfPR, SHOKUMU_BOXES['career.selfPR']!, 'career.selfPR', m, issues)
  if (pr.length) {
    heading(f, '自己PR')
    paragraph(f, pr)
  }

  f.need(LH + 2)
  f.y += 2
  f.pg.text('以上', X1, f.y + LH - 1.4, SZ, 'right')

  if (f.pages.length > MAX_PAGES) issues.push({ field: 'pages', used: f.pages.length, max: MAX_PAGES })
  return { pages: f.pages.slice(0, MAX_PAGES).map((x) => x.ops), issues }
}
