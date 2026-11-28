import { parseISODate, todayISO, ymIndex } from './dates'
import { layoutRirekisho, rirekishoBoxes, styleFields } from './layout/rirekisho'
import { SHOKUMU_BOXES, layoutShokumu } from './layout/shokumu'
import { SOUFUJO_BOXES, layoutSoufujo } from './layout/soufujo'
import type { DocLayout } from './layout/ops'
import type { DocKind, Profile, RirekishoStyle } from './model'
import { missingGlyphs, type BoxSpec, type Metrics } from './text'

/**
 * Everything that blocks a download, computed from the profile alone. The
 * layout runs here too, so "doesn't fit" means exactly what the PDF would do.
 */

export type IssueCode = 'required' | 'invalid' | 'order' | 'overflow' | 'glyph' | 'kana' | 'future'

export interface Issue {
  field: string
  code: IssueCode
  /** overflow: "used/max"; glyph: the characters. */
  detail?: string
}

export interface DocSpec {
  kind: DocKind
  style: RirekishoStyle
}

const POSTAL = /^\d{3}-?\d{4}$/
const PHONE = /^[0-9０-９+()\-‐ー－\s]{10,16}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const KANA = /^[ぁ-ゖァ-ヺー・\s　]*$/

export function boxesFor(spec: DocSpec): Record<string, BoxSpec> {
  if (spec.kind === 'shokumu') return SHOKUMU_BOXES
  if (spec.kind === 'soufujo') return SOUFUJO_BOXES
  return rirekishoBoxes(spec.style)
}

export function layoutFor(spec: DocSpec, p: Profile, m: Metrics): DocLayout {
  if (spec.kind === 'shokumu') return layoutShokumu(p, m)
  if (spec.kind === 'soufujo') return layoutSoufujo(p, m)
  return layoutRirekisho(p, spec.style, m)
}

/** Every string in the profile with its field path (photo excluded). */
function strings(p: Profile): [string, string][] {
  const out: [string, string][] = []
  const walk = (v: unknown, path: string) => {
    if (typeof v === 'string') {
      if (path !== 'person.photo') out.push([path, v])
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}.${i}`))
    else if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k)
  }
  walk(p, '')
  return out
}

export function validate(p: Profile, spec: DocSpec, m: Metrics): Issue[] {
  const issues: Issue[] = []
  const add = (field: string, code: IssueCode, detail?: string) =>
    issues.push(detail === undefined ? { field, code } : { field, code, detail })
  const req = (field: string, v: string) => {
    if (!v.trim()) add(field, 'required')
  }
  const person = p.person
  const today = todayISO()
  const nowIdx = ymIndex({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) })!
  const fields = spec.kind === 'rirekisho' ? styleFields(spec.style) : new Set<string>()

  if (p.docDate && !parseISODate(p.docDate)) add('docDate', 'invalid')

  req('person.familyName', person.familyName)
  req('person.givenName', person.givenName)

  if (spec.kind === 'rirekisho') {
    req('person.familyKana', person.familyKana)
    req('person.givenKana', person.givenKana)
    for (const f of ['familyKana', 'givenKana', 'addressKana', 'contactAddressKana'] as const)
      if (!KANA.test(person[f])) add(`person.${f}`, 'kana')

    const b = parseISODate(person.birth)
    if (!person.birth) add('person.birth', 'required')
    else if (!b) add('person.birth', 'invalid')
    else if (person.birth >= today) add('person.birth', 'future')
    else if (b.y < Number(today.slice(0, 4)) - 100) add('person.birth', 'invalid')

    if (fields.has('nationality')) {
      req('person.nationality', person.nationality)
      req('person.visaStatus', person.visaStatus)
      if (person.visaExpiry && !parseISODate(person.visaExpiry)) add('person.visaExpiry', 'invalid')
    }

    if (!p.schools.some((s) => s.name.trim())) add('schools', 'required')
    p.schools.forEach((s, i) => {
      if (!s.name.trim()) return
      const a = ymIndex(s.start), e = ymIndex(s.end)
      if (a == null) add(`schools.${i}.start`, 'required')
      else if (a > nowIdx) add(`schools.${i}.start`, 'future')
      if (s.status !== '在学中' && e == null) add(`schools.${i}.end`, 'required')
      if (a != null && e != null && e <= a) add(`schools.${i}.end`, 'order')
      if (b && a != null && a < b.y * 12 + b.m - 1) add(`schools.${i}.start`, 'order')
    })
    p.licenses.forEach((l, i) => {
      if (l.name.trim() && ymIndex(l.date) == null) add(`licenses.${i}.date`, 'required')
    })
  }

  if (spec.kind !== 'shokumu') {
    req('person.address', person.address)
    req('person.phone', person.phone)
    if (person.phone && !PHONE.test(person.phone)) add('person.phone', 'invalid')
  }
  if (spec.kind === 'rirekisho') {
    req('person.postal', person.postal)
    req('person.addressKana', person.addressKana)
  }
  if (person.postal && !POSTAL.test(person.postal)) add('person.postal', 'invalid')
  if (person.email && !EMAIL.test(person.email)) add('person.email', 'invalid')
  if (person.contactPostal && !POSTAL.test(person.contactPostal)) add('person.contactPostal', 'invalid')

  p.jobs.forEach((j, i) => {
    if (!j.company.trim()) return
    const a = ymIndex(j.start), e = ymIndex(j.end)
    if (a == null) add(`jobs.${i}.start`, 'required')
    else if (a > nowIdx + 6) add(`jobs.${i}.start`, 'future')
    if (!j.current && e == null) add(`jobs.${i}.end`, 'required')
    if (!j.current && a != null && e != null && e < a) add(`jobs.${i}.end`, 'order')
    if (spec.kind === 'shokumu' && !j.duties.trim()) add(`jobs.${i}.duties`, 'required')
  })

  if (spec.kind === 'shokumu') {
    if (!p.jobs.some((j) => j.company.trim())) add('jobs', 'required')
    req('career.summary', p.career.summary)
  }
  if (spec.kind === 'soufujo') req('cover.company', p.cover.company)

  for (const [path, v] of strings(p)) {
    const miss = missingGlyphs(v, m)
    if (miss.length) add(path, 'glyph', miss.join(''))
  }

  for (const i of layoutFor(spec, p, m).issues) add(i.field, 'overflow', `${i.used}/${i.max}`)

  // One message per field is enough: keep the first.
  const seen = new Set<string>()
  return issues.filter((i) => (seen.has(i.field) ? false : (seen.add(i.field), true)))
}
