import { ageAt, formatDate, parseISODate, rowMonth, rowYear, todayISO } from '../dates'
import type { Profile, RirekishoStyle } from '../model'
import { PT_TO_MM, type BoxSpec, type Metrics } from '../text'
import { historyRows, licenseRows, type HistoryRow } from './history'
import { DOT, INNER, OUTER, Page, linesFor, type DocLayout, type LayoutIssue } from './ops'

/**
 * 履歴書 on A4 portrait, after the MHLW 2021 model (厚生労働省 履歴書様式例,
 * successor of the JIS Z 8303 example). Every block is placed in mm here and
 * nowhere else: the form's per-field limits are derived from the same specs.
 */

const X0 = 15
const X1 = 195
const CW = X1 - X0
const NAME_W = 140 // name block, left of the photo
const PHONE_W = 45
const YEAR_W = 17
const MONTH_W = 9
const ROW_H = 8.5
const HEAD_H = 8

const SZ = { label: 7.5, small: 6.5, kana: 8.5, name: 18, value: 10.5, row: 10, para: 10 }
const PARA_LH = 5.4
const TEXT_PAD = 2

type Block =
  | { k: 'name'; y: number; foreign: boolean }
  | { k: 'address'; y: number; contact: boolean; extra: 'station' | 'commute' | null }
  | { k: 'history'; y: number; rows: number }
  | { k: 'licenses'; y: number; rows: number }
  | { k: 'text'; y: number; h: number; field: TextField; label: string; note?: string }
  | { k: 'skills'; y: number }

type TextField = 'motivation' | 'selfPR' | 'wishes' | 'partTime.days'

const SPECS: Record<RirekishoStyle, Block[][]> = {
  jis: [
    [
      { k: 'name', y: 27, foreign: false },
      { k: 'address', y: 62, contact: true, extra: null },
      { k: 'history', y: 119, rows: 18 },
    ],
    [
      { k: 'history', y: 15, rows: 12 },
      { k: 'licenses', y: 129, rows: 6 },
      { k: 'text', y: 192, h: 50, field: 'motivation', label: '志望の動機、特技、好きな学科、アピールポイントなど' },
      { k: 'text', y: 246, h: 36, field: 'wishes', label: '本人希望記入欄', note: '（特に給料・職種・勤務時間・勤務地・その他についての希望などがあれば記入）' },
    ],
  ],
  foreign: [
    [
      { k: 'name', y: 27, foreign: true },
      { k: 'address', y: 79, contact: true, extra: 'station' },
      { k: 'history', y: 142, rows: 15 },
    ],
    [
      { k: 'history', y: 15, rows: 8 },
      { k: 'licenses', y: 94, rows: 5 },
      { k: 'skills', y: 148 },
      { k: 'text', y: 181, h: 34, field: 'selfPR', label: '自己PR' },
      { k: 'text', y: 218, h: 34, field: 'motivation', label: '志望動機' },
      { k: 'text', y: 255, h: 27, field: 'wishes', label: '本人希望記入欄' },
    ],
  ],
  parttime: [
    [
      { k: 'name', y: 27, foreign: false },
      { k: 'address', y: 62, contact: false, extra: 'commute' },
      { k: 'history', y: 103, rows: 10 },
      { k: 'licenses', y: 199, rows: 3 },
      { k: 'text', y: 235, h: 25, field: 'motivation', label: '志望動機' },
      { k: 'text', y: 263, h: 19, field: 'partTime.days', label: '勤務希望（曜日・時間帯）' },
    ],
  ],
}

const SKILL_ROWS = [
  { field: 'skills.specialty', label: '専門分野' },
  { field: 'skills.languages', label: '語学' },
  { field: 'skills.pc', label: 'PCスキル' },
] as const
const SKILL_H = 10
const SKILL_LABEL_W = 28

const textBox = (h: number): BoxSpec => ({
  widthMm: CW - TEXT_PAD * 2,
  sizePt: SZ.para,
  maxLines: linesFor(h - 7.5, PARA_LH),
  minPt: 7,
})

const rowTextWidth = CW - YEAR_W - MONTH_W - 4

/** Per-field limits for the form, derived from the same geometry the PDF uses. */
export function rirekishoBoxes(style: RirekishoStyle): Record<string, BoxSpec> {
  const boxes: Record<string, BoxSpec> = {
    name: { widthMm: NAME_W - 24, sizePt: SZ.name, maxLines: 1 },
    nameKana: { widthMm: NAME_W - 24, sizePt: SZ.kana, maxLines: 1 },
    address: { widthMm: CW - PHONE_W - 4, sizePt: SZ.value, maxLines: 2 },
    addressKana: { widthMm: CW - PHONE_W - 24, sizePt: SZ.kana, maxLines: 1 },
    contactAddress: { widthMm: CW - PHONE_W - 4, sizePt: SZ.value, maxLines: 2 },
    contactAddressKana: { widthMm: CW - PHONE_W - 24, sizePt: SZ.kana, maxLines: 1 },
    email: { widthMm: CW - 24, sizePt: SZ.value, maxLines: 1 },
    historyRow: { widthMm: rowTextWidth, sizePt: SZ.row, maxLines: 2 },
    station: { widthMm: CW / 2 - 24, sizePt: SZ.value, maxLines: 1 },
    nationality: { widthMm: NAME_W - 24, sizePt: SZ.value, maxLines: 1 },
    visaStatus: { widthMm: 64, sizePt: SZ.value, maxLines: 1 },
  }
  for (const page of SPECS[style]) {
    for (const b of page) {
      if (b.k === 'text') boxes[b.field] = textBox(b.h)
      if (b.k === 'skills')
        for (const s of SKILL_ROWS) boxes[s.field] = { widthMm: CW - SKILL_LABEL_W - 4, sizePt: 9, maxLines: 2 }
    }
  }
  return boxes
}

export function historyCapacity(style: RirekishoStyle): { history: number; licenses: number } {
  let history = 0, licenses = 0
  for (const page of SPECS[style])
    for (const b of page) {
      if (b.k === 'history') history += b.rows
      if (b.k === 'licenses') licenses += b.rows
    }
  return { history, licenses }
}

/** Fields shown in the form for this style (others are not printed). */
export function styleFields(style: RirekishoStyle): Set<string> {
  const f = new Set<string>()
  for (const page of SPECS[style])
    for (const b of page) {
      if (b.k === 'text') f.add(b.field)
      if (b.k === 'skills') SKILL_ROWS.forEach((s) => f.add(s.field))
      if (b.k === 'name' && b.foreign) ['nationality', 'visaStatus', 'visaExpiry'].forEach((x) => f.add(x))
      if (b.k === 'address') {
        if (b.contact) f.add('contact')
        if (b.extra) f.add('station')
        if (b.extra === 'commute') f.add('partTime.commute')
      }
    }
  return f
}

function getField(p: Profile, field: string): string {
  const [a, b] = field.split('.') as [string, string | undefined]
  const v = (p as unknown as Record<string, unknown>)[a]
  if (b && v && typeof v === 'object') return String((v as Record<string, unknown>)[b] ?? '')
  return typeof v === 'string' ? v : ''
}

interface Ctx {
  p: Profile
  m: Metrics
  issues: LayoutIssue[]
  rows: HistoryRow[][] // wrapped 学歴・職歴 rows, consumed page by page
  lic: HistoryRow[][]
}

export function layoutRirekisho(p: Profile, style: RirekishoStyle, m: Metrics): DocLayout {
  const issues: LayoutIssue[] = []
  const probe = new Page(m)
  const wrapRows = (rows: HistoryRow[]) =>
    rows.map((r) => {
      const lines = probe.wrap(r.text, rowTextWidth, SZ.row)
      return lines.map((text, i) => ({ date: i === 0 ? r.date : null, text, align: r.align }))
    })
  const ctx: Ctx = { p, m, issues, rows: wrapRows(historyRows(p)), lic: wrapRows(licenseRows(p.licenses)) }

  const cap = historyCapacity(style)
  const usedH = ctx.rows.reduce((n, r) => n + r.length, 0)
  const usedL = ctx.lic.reduce((n, r) => n + r.length, 0)
  if (usedH > cap.history) issues.push({ field: 'history', used: usedH, max: cap.history })
  if (usedL > cap.licenses) issues.push({ field: 'licenses', used: usedL, max: cap.licenses })

  const pages = SPECS[style].map((blocks, i) => {
    const pg = new Page(m)
    if (i === 0) header(pg, p)
    for (const b of blocks) drawBlock(pg, b, ctx)
    return pg.ops
  })
  // Rows left over after a wrapped entry was moved to keep it together.
  if (ctx.rows.length && !issues.some((i) => i.field === 'history'))
    issues.push({ field: 'history', used: cap.history + 1, max: cap.history })
  if (ctx.lic.length && !issues.some((i) => i.field === 'licenses'))
    issues.push({ field: 'licenses', used: cap.licenses + 1, max: cap.licenses })
  return { pages, issues }
}

function header(pg: Page, p: Profile): void {
  pg.spaced('履歴書', X0, 22, 18, 0.9)
  const date = formatDate(p.docDate || todayISO(), p.era)
  pg.text(`${date}現在`, X0 + NAME_W, 24.5, 9, 'right')

  const x = X0 + NAME_W + 5, y = 12, w = 30, h = 40
  if (p.person.photo) {
    pg.image(p.person.photo, x, y, w, h)
    pg.rect(x, y, w, h, INNER)
  } else {
    pg.rect(x, y, w, h, INNER, { dash: [1.2, 0.9] })
    const cx = x + w / 2
    pg.text('写真をはる位置', cx, y + 9, 6.5, 'center')
    pg.text('写真をはる必要が', cx, y + 16, 5.5, 'center')
    pg.text('ある場合', cx, y + 19, 5.5, 'center')
    pg.text('1. 縦 36～40mm', cx, y + 25, 5.5, 'center')
    pg.text('　 横 24～30mm', cx, y + 28, 5.5, 'center')
    pg.text('2. 本人単身胸から上', cx, y + 32, 5.5, 'center')
  }
}

function fit(pg: Page, ctx: Ctx, s: string, field: string, box: BoxSpec): string[] {
  const lines = pg.wrap(s, box.widthMm, box.sizePt)
  if (s.trim() && lines.length > box.maxLines) ctx.issues.push({ field, used: lines.length, max: box.maxLines })
  return lines.slice(0, box.maxLines)
}

function drawBlock(pg: Page, b: Block, ctx: Ctx): void {
  switch (b.k) {
    case 'name':
      return nameBlock(pg, b.y, b.foreign, ctx)
    case 'address':
      return addressBlock(pg, b.y, b.contact, b.extra, ctx)
    case 'history':
      return table(pg, b.y, b.rows, '学歴・職歴（各別にまとめて書く）', ctx.rows, ctx)
    case 'licenses':
      return table(pg, b.y, b.rows, '免許・資格', ctx.lic, ctx)
    case 'skills':
      return skillsBlock(pg, b.y, ctx)
    case 'text': {
      pg.rect(X0, b.y, CW, b.h)
      pg.text(b.label, X0 + TEXT_PAD, b.y + 4.5, SZ.label)
      if (b.note) pg.text(b.note, X0 + TEXT_PAD + pg.width(b.label, SZ.label) + 1, b.y + 4.5, SZ.small)
      pg.para(getField(ctx.p, b.field), X0 + TEXT_PAD, b.y + 11, PARA_LH, textBox(b.h), b.field, ctx.issues)
      return
    }
  }
}

function nameBlock(pg: Page, y: number, foreign: boolean, ctx: Ctx): void {
  const { person, docDate } = ctx.p
  const x = X0, w = NAME_W, vx = x + 22
  const boxes = rirekishoBoxes('jis')
  const h = 33 + (foreign ? 16 : 0)
  pg.rect(x, y, w, h)

  pg.textMid('ふりがな', x + 2, y, 7, SZ.small)
  const kana = [person.familyKana, person.givenKana].filter(Boolean).join('　')
  pg.textMid(fit(pg, ctx, kana, 'person.familyKana', boxes.nameKana!)[0] ?? '', vx, y, 7, SZ.kana)
  pg.hline(x, x + w, y + 7, INNER, DOT)

  pg.text('氏　　名', x + 2, y + 11.5, SZ.label)
  const name = [person.familyName, person.givenName].filter(Boolean).join('　')
  pg.textMid(fit(pg, ctx, name, 'person.familyName', boxes.name!)[0] ?? '', vx, y + 7, 17, SZ.name)
  pg.hline(x, x + w, y + 24)

  const gx = x + w - 34
  const b = parseISODate(person.birth)
  if (b) {
    const age = ageAt(person.birth, docDate || todayISO())
    pg.textMid(`${formatDate(person.birth, ctx.p.era)}生　（満 ${age ?? ''} 歳）`, x + 4, y + 24, 9, SZ.value)
  } else {
    pg.textMid('年　　月　　日生　（満　　歳）', x + 24, y + 24, 9, SZ.value)
  }
  pg.vline(gx, y + 24, y + 33)
  pg.text('※性別', gx + 1.5, y + 27.5, SZ.small)
  pg.textMid(person.gender, gx + 20, y + 26, 7, SZ.value, 'center')

  if (foreign) {
    pg.hline(x, x + w, y + 33)
    pg.textMid('国籍・地域', x + 2, y + 33, 8, SZ.small)
    pg.textMid(person.nationality, vx, y + 33, 8, SZ.value)
    pg.hline(x, x + w, y + 41)
    pg.textMid('在留資格', x + 2, y + 41, 8, SZ.small)
    pg.textMid(person.visaStatus, vx, y + 41, 8, SZ.value)
    pg.vline(x + 90, y + 41, y + 49)
    pg.textMid('在留期限', x + 92, y + 41, 8, SZ.small)
    const exp = parseISODate(person.visaExpiry) ? formatDate(person.visaExpiry, ctx.p.era).replace(/ /g, '') : ''
    pg.textMid(exp, x + w - 2, y + 41, 8, 9, 'right')
  }
}

function addressBlock(pg: Page, y: number, contact: boolean, extra: 'station' | 'commute' | null, ctx: Ctx): void {
  const { person } = ctx.p
  const boxes = rirekishoBoxes('jis')
  const px = X1 - PHONE_W
  let cy = y

  const addr = (top: number, label: string, postal: string, kana: string, text: string, phone: string, field: string, note?: string) => {
    pg.textMid('ふりがな', X0 + 2, top, 7, SZ.small)
    pg.textMid(fit(pg, ctx, kana, `person.${field}Kana`, boxes.addressKana!)[0] ?? '', X0 + 22, top, 7, SZ.kana)
    pg.hline(X0, px, top + 7, INNER, DOT)
    pg.text(`${label}　〒${postal}`, X0 + 2, top + 11, SZ.label)
    if (note) pg.text(note, X0 + 2 + pg.width(`${label}　〒${postal}`, SZ.label) + 2, top + 11, SZ.small)
    fit(pg, ctx, text, `person.${field}`, boxes.address!).forEach((ln, i) => pg.text(ln, X0 + 2, top + 16 + i * 4.9, SZ.value))
    pg.vline(px, top, top + 23 + 0)
    pg.text('電話', px + 2, top + 4.5, SZ.label)
    pg.textMid(phone, px + PHONE_W / 2, top + 7, 16, SZ.value, 'center')
  }

  // Address lines need 2 rows of 4.9mm under the label: block is 7 + 16 = 23mm.
  addr(cy, '現住所', person.postal, person.addressKana, person.address, person.phone, 'address')
  cy += 23
  pg.hline(X0, X1, cy)
  pg.textMid('E-mail', X0 + 2, cy, 7, SZ.small)
  pg.textMid(fit(pg, ctx, person.email, 'person.email', boxes.email!)[0] ?? '', X0 + 22, cy, 7, SZ.value)
  cy += 7

  if (contact) {
    pg.hline(X0, X1, cy)
    const same = !person.contactAddress.trim()
    addr(
      cy,
      '連絡先',
      same ? '' : person.contactPostal,
      same ? '' : person.contactAddressKana,
      same ? '同上' : person.contactAddress,
      same ? '' : person.contactPhone,
      'contactAddress',
      '（現住所以外に連絡を希望する場合のみ記入）',
    )
    cy += 23
  }

  if (extra) {
    pg.hline(X0, X1, cy)
    const h = extra === 'commute' ? 8 : 7
    pg.textMid('最寄り駅', X0 + 2, cy, h, SZ.small)
    pg.textMid(fit(pg, ctx, person.station, 'person.station', boxes.station!)[0] ?? '', X0 + 22, cy, h, SZ.value)
    if (extra === 'commute') {
      const mx = X0 + CW / 2
      pg.vline(mx, cy, cy + h)
      pg.textMid('通勤時間', mx + 2, cy, h, SZ.small)
      const c = ctx.p.partTime.commute.trim()
      pg.textMid(c ? `約 ${c} 分` : '約　　　分', mx + 22, cy, h, SZ.value)
    }
    cy += h
  }
  pg.rect(X0, y, CW, cy - y)
}

function table(pg: Page, y: number, rows: number, title: string, queue: HistoryRow[][], ctx: Ctx): void {
  const yx = X0 + YEAR_W, mx = yx + MONTH_W
  const h = HEAD_H + rows * ROW_H
  pg.rect(X0, y, CW, h)
  pg.vline(yx, y, y + h)
  pg.vline(mx, y, y + h)
  pg.textMid('年', X0 + YEAR_W / 2, y, HEAD_H, 8.5, 'center')
  pg.textMid('月', yx + MONTH_W / 2, y, HEAD_H, 8.5, 'center')
  pg.textMid(title, (mx + X1) / 2, y, HEAD_H, 8.5, 'center')

  let ry = y + HEAD_H
  for (let i = 0; i < rows; i++, ry += ROW_H) {
    pg.hline(X0, X1, ry)
    const group = queue[0]
    if (!group) continue
    // Keep a wrapped entry on one page: if it does not fit in the remaining rows, move it.
    if (group.length > rows - i && group.length <= rows) continue
    const row = group.shift()!
    if (group.length === 0) queue.shift()
    if (row.date) {
      pg.textMid(rowYear(row.date, ctx.p.era), X0 + YEAR_W / 2, ry, ROW_H, SZ.row, 'center')
      pg.textMid(rowMonth(row.date), yx + MONTH_W / 2, ry, ROW_H, SZ.row, 'center')
    }
    const tx = row.align === 'center' ? (mx + X1) / 2 : row.align === 'right' ? X1 - 4 : mx + 2
    pg.textMid(row.text, tx, ry, ROW_H, SZ.row, row.align)
  }
}

function skillsBlock(pg: Page, y: number, ctx: Ctx): void {
  const h = SKILL_ROWS.length * SKILL_H
  pg.rect(X0, y, CW, h)
  pg.vline(X0 + SKILL_LABEL_W, y, y + h)
  const box: BoxSpec = { widthMm: CW - SKILL_LABEL_W - 4, sizePt: 9, maxLines: 2, minPt: 7 }
  SKILL_ROWS.forEach((s, i) => {
    const top = y + i * SKILL_H
    if (i > 0) pg.hline(X0, X1, top)
    pg.textMid(s.label, X0 + SKILL_LABEL_W / 2, top, SKILL_H, 8, 'center')
    const r = pg.fit(getField(ctx.p, s.field), box)
    if (!r.fits) ctx.issues.push({ field: s.field, used: r.used, max: r.max })
    const lines = r.lines.slice(0, r.max)
    const lh = 4.2 * (r.sizePt / 9)
    const first = top + SKILL_H / 2 + r.sizePt * PT_TO_MM * 0.36 - ((lines.length - 1) * lh) / 2
    lines.forEach((ln, j) => pg.text(ln, X0 + SKILL_LABEL_W + 2, first + j * lh, r.sizePt))
  })
}
