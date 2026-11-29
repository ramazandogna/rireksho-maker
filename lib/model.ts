import { z } from 'zod'

/**
 * One data model for every document. The user types each fact once; the
 * 履歴書, 職務経歴書 and 送付状 all read from it. The schema is the trust
 * boundary for JSON loaded from a file, localStorage or Google Drive.
 */

const str = (max: number) => z.string().max(max).catch('')

export const YearMonth = z
  .object({
    y: z.number().int().min(1900).max(2100).nullable().catch(null),
    m: z.number().int().min(1).max(12).nullable().catch(null),
  })
  .catch({ y: null, m: null })
export type YearMonth = z.infer<typeof YearMonth>

export const SCHOOL_STATUS = ['卒業', '修了', '中途退学', '卒業見込み', '在学中'] as const
export const LEAVE_REASON = ['一身上の都合により退社', '会社都合により退社', '契約期間満了により退社', '退職'] as const
export const EMPLOYMENT = ['正社員', '契約社員', '派遣社員', 'アルバイト', 'インターン'] as const

export const School = z.object({
  id: str(40),
  name: str(60),
  faculty: str(60),
  start: YearMonth,
  end: YearMonth,
  status: z.enum(SCHOOL_STATUS).catch('卒業'),
})
export type School = z.infer<typeof School>

export const MAX_JOB_EVENTS = 8
export const JobEvent = z.object({ id: str(40), date: YearMonth, text: str(60) })
export type JobEvent = z.infer<typeof JobEvent>

export const Job = z.object({
  id: str(40),
  company: str(60),
  employment: z.enum(EMPLOYMENT).catch('正社員'),
  department: str(60),
  start: YearMonth,
  end: YearMonth,
  current: z.boolean().catch(false),
  leaveReason: z.enum(LEAVE_REASON).catch('一身上の都合により退社'),
  business: str(80),
  employees: str(20),
  duties: str(1200),
  events: z.array(JobEvent).catch([]).transform((a) => a.slice(0, MAX_JOB_EVENTS)),
})
export type Job = z.infer<typeof Job>

export const License = z.object({ id: str(40), date: YearMonth, name: str(60) })
export type License = z.infer<typeof License>

export const Profile = z.object({
  version: z.literal(1).catch(1),
  docDate: str(10), // YYYY-MM-DD, empty = today
  era: z.enum(['western', 'japanese']).catch('western'),
  person: z
    .object({
      familyName: str(20),
      givenName: str(20),
      familyKana: str(30),
      givenKana: str(30),
      birth: str(10),
      gender: str(10),
      nationality: str(30),
      visaStatus: str(30),
      visaExpiry: str(10),
      postal: str(8),
      address: str(80),
      addressKana: str(120),
      phone: str(20),
      email: str(80),
      station: str(40),
      contactPostal: str(8),
      contactAddress: str(80),
      contactAddressKana: str(120),
      contactPhone: str(20),
      photo: z.string().max(200_000).regex(/^(data:image\/jpeg;base64,[A-Za-z0-9+/=]+)?$/).catch(''),
    })
    .catch(() => emptyPerson()),
  schools: z.array(School).max(12).catch([]),
  jobs: z.array(Job).max(15).catch([]),
  licenses: z.array(License).max(12).catch([]),
  skills: z
    .object({ specialty: str(400), languages: str(400), pc: str(400) })
    .catch({ specialty: '', languages: '', pc: '' }),
  selfPR: str(1200),
  motivation: str(1200),
  wishes: str(400),
  partTime: z
    .object({ days: str(200), commute: str(20) })
    .catch({ days: '', commute: '' }),
  career: z
    .object({ summary: str(600), skills: str(800), projects: str(1200), selfPR: str(1500) })
    .catch({ summary: '', skills: '', projects: '', selfPR: '' }),
  cover: z
    .object({
      company: str(60),
      department: str(60),
      recipient: str(30),
      body: str(1000),
      enclosures: str(200),
    })
    .catch({ company: '', department: '', recipient: '', body: '', enclosures: '' }),
})
export type Profile = z.infer<typeof Profile>
export type Person = Profile['person']

function emptyPerson(): Person {
  return {
    familyName: '', givenName: '', familyKana: '', givenKana: '', birth: '', gender: '',
    nationality: '', visaStatus: '', visaExpiry: '', postal: '', address: '', addressKana: '',
    phone: '', email: '', station: '', contactPostal: '', contactAddress: '', contactAddressKana: '',
    contactPhone: '', photo: '',
  }
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export const emptyYM = (): YearMonth => ({ y: null, m: null })

export function newSchool(): School {
  return { id: newId(), name: '', faculty: '', start: emptyYM(), end: emptyYM(), status: '卒業' }
}
export function newJob(): Job {
  return {
    id: newId(), company: '', employment: '正社員', department: '', start: emptyYM(), end: emptyYM(),
    current: false, leaveReason: '一身上の都合により退社', business: '', employees: '', duties: '', events: [],
  }
}
export function newJobEvent(): JobEvent {
  return { id: newId(), date: emptyYM(), text: '' }
}
export function newLicense(): License {
  return { id: newId(), date: emptyYM(), name: '' }
}

export function emptyProfile(): Profile {
  return {
    version: 1,
    docDate: '',
    era: 'western',
    person: emptyPerson(),
    schools: [newSchool()],
    jobs: [],
    licenses: [],
    skills: { specialty: '', languages: '', pc: '' },
    selfPR: '',
    motivation: '',
    wishes: '貴社の規定に従います。',
    partTime: { days: '', commute: '' },
    career: { summary: '', skills: '', projects: '', selfPR: '' },
    cover: {
      company: '',
      department: '',
      recipient: '',
      body: '',
      enclosures: '履歴書　1通\n職務経歴書　1通',
    },
  }
}

/** Parse untrusted JSON into a valid profile; invalid fields fall back to empty. */
export function parseProfile(input: unknown): Profile | null {
  if (!input || typeof input !== 'object') return null
  const r = Profile.safeParse(input)
  return r.success ? r.data : null
}

export type DocKind = 'rirekisho' | 'shokumu' | 'soufujo'
export type RirekishoStyle = 'jis' | 'foreign' | 'parttime'
export const RIREKISHO_STYLES: readonly RirekishoStyle[] = ['jis', 'foreign', 'parttime']
