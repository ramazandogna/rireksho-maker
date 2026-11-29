/** i18n key (and 1-based item number) naming a field path in messages. */
const PERSON: Record<string, string> = {
  contactPostal: 'postal', contactAddress: 'address', contactAddressKana: 'addressKana', contactPhone: 'phone',
}
const ITEM: Record<string, Record<string, string>> = {
  schools: { name: 'schoolName', faculty: 'faculty', start: 'enrolled', end: 'graduated' },
  jobs: { company: 'company', department: 'department', start: 'jobStart', end: 'jobEnd', duties: 'duties', business: 'business' },
  licenses: { date: 'licenseDate', name: 'licenseName' },
}
const TOP: Record<string, string> = {
  history: 'fit.rows', licenses: 'f.licenseName', schools: 'f.schoolName', jobs: 'f.company', pages: 'fit.pages',
  docDate: 'f.docDate', motivation: 'f.motivation', selfPR: 'f.selfPR', wishes: 'f.wishes',
  'partTime.days': 'f.days', 'partTime.commute': 'f.commute', 'career.summary': 'f.summary', 'career.skills': 'f.careerSkills', 'career.projects': 'f.careerProjects',
  'career.selfPR': 'f.selfPR', 'skills.specialty': 'f.specialty', 'skills.languages': 'f.languages', 'skills.pc': 'f.pc',
  'cover.company': 'f.coverCompany', 'cover.department': 'f.coverDepartment', 'cover.recipient': 'f.coverRecipient',
  'cover.body': 'f.coverBody', 'cover.enclosures': 'f.enclosures',
}

export function fieldLabel(path: string): { key: string; n?: number } {
  if (TOP[path]) return { key: TOP[path]! }
  const [a, b, c] = path.split('.')
  if (a === 'jobs' && c === 'events') return { key: 'f.eventText', n: Number(b) + 1 }
  if (a === 'person' && b) return { key: `f.${PERSON[b] ?? b}` }
  if (a && ITEM[a] && b != null && c) return { key: `f.${ITEM[a]![c] ?? c}`, n: Number(b) + 1 }
  return { key: TOP[a ?? ''] ?? 'f.unknown' }
}
