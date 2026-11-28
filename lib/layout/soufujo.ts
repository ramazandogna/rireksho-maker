import { formatDate, todayISO } from '../dates'
import type { Profile } from '../model'
import type { BoxSpec, Metrics } from '../text'
import { Page, type DocLayout, type LayoutIssue } from './ops'

/** 送付状: one A4 page in standard Japanese business-letter layout. */

const X0 = 25
const X1 = 185
const CW = X1 - X0
const SENDER_X = 120
const BODY_LH = 6.6
const BODY_TOP = 116

export const DEFAULT_COVER_BODY =
  '拝啓　時下ますますご清栄のこととお慶び申し上げます。\n' +
  'このたび、貴社の求人を拝見し、応募させていただきました。\n' +
  '下記のとおり応募書類をお送りいたしますので、ご査収のほどよろしくお願い申し上げます。\n' +
  'ご多忙のところ恐縮ですが、ぜひ一度面接の機会をいただけますと幸いです。'

export const SOUFUJO_BOXES: Record<string, BoxSpec> = {
  'cover.body': { widthMm: CW, sizePt: 10.5, maxLines: 13 },
  'cover.enclosures': { widthMm: 80, sizePt: 10.5, maxLines: 5 },
  'cover.company': { widthMm: 90, sizePt: 12, maxLines: 1 },
  'cover.department': { widthMm: 90, sizePt: 10.5, maxLines: 1 },
  senderAddress: { widthMm: X1 - SENDER_X, sizePt: 9.5, maxLines: 2 },
}

export function layoutSoufujo(p: Profile, m: Metrics): DocLayout {
  const issues: LayoutIssue[] = []
  const pg = new Page(m)
  const c = p.cover
  const one = (s: string, field: string, box: BoxSpec): string => {
    const lines = pg.wrap(s, box.widthMm, box.sizePt)
    if (s.trim() && lines.length > box.maxLines) issues.push({ field, used: lines.length, max: box.maxLines })
    return lines[0] ?? ''
  }

  pg.text(formatDate(p.docDate || todayISO(), p.era).replace(/ /g, ''), X1, 30, 10.5, 'right')

  // Recipient, top left.
  let y = 42
  if (c.company.trim()) {
    pg.text(one(c.company, 'cover.company', SOUFUJO_BOXES['cover.company']!), X0, y, 12)
    y += 7
  }
  if (c.department.trim()) {
    pg.text(one(c.department, 'cover.department', SOUFUJO_BOXES['cover.department']!), X0, y, 10.5)
    y += 6.5
  }
  pg.text(c.recipient.trim() ? `${c.recipient.trim()}　様` : '採用ご担当者様', X0, y, 11)

  // Sender, right.
  const person = p.person
  let sy = 66
  const sender = (s: string, size = 9.5) => {
    if (!s) return
    pg.text(s, SENDER_X, sy, size)
    sy += size * 0.55
  }
  if (person.postal) sender(`〒${person.postal}`)
  const addr = pg.wrap(person.address, SOUFUJO_BOXES.senderAddress!.widthMm, 9.5)
  if (addr.length > 2) issues.push({ field: 'person.address', used: addr.length, max: 2 })
  addr.slice(0, 2).forEach((a) => sender(a))
  if (person.phone) sender(`TEL：${person.phone}`)
  if (person.email) sender(`E-mail：${person.email}`)
  sy += 1.5
  sender([person.familyName, person.givenName].filter(Boolean).join('　'), 11)

  pg.text('応募書類の送付について', 105, 104, 14, 'center')

  const body = c.body.trim() ? c.body : DEFAULT_COVER_BODY
  const n = pg.para(body, X0, BODY_TOP, BODY_LH, SOUFUJO_BOXES['cover.body']!, 'cover.body', issues)
  const lines = Math.min(n, SOUFUJO_BOXES['cover.body']!.maxLines)
  pg.text('敬具', X1, BODY_TOP + lines * BODY_LH + 2, 10.5, 'right')

  const ky = BODY_TOP + (lines + 2) * BODY_LH + 6
  pg.text('記', 105, ky, 10.5, 'center')
  const enc = c.enclosures.trim() || '履歴書　1通\n職務経歴書　1通'
  const encLines = pg.wrap(enc, 80, 10.5)
  if (encLines.length > 5) issues.push({ field: 'cover.enclosures', used: encLines.length, max: 5 })
  encLines.slice(0, 5).forEach((ln, i) => pg.text(ln, 80, ky + 10 + i * BODY_LH, 10.5))
  pg.text('以上', X1, ky + 10 + Math.min(encLines.length, 5) * BODY_LH + 2, 10.5, 'right')

  return { pages: [pg.ops], issues }
}
