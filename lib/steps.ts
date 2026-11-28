import type { DocKind } from './model'

export type StepKey = 'person' | 'contact' | 'photo' | 'schools' | 'jobs' | 'licenses' | 'texts' | 'career' | 'cover' | 'preview'

export function stepsFor(kind: DocKind): StepKey[] {
  if (kind === 'shokumu') return ['person', 'jobs', 'career', 'licenses', 'preview']
  if (kind === 'soufujo') return ['person', 'contact', 'cover', 'preview']
  return ['person', 'contact', 'photo', 'schools', 'jobs', 'licenses', 'texts', 'preview']
}

const PREFIXES: Record<StepKey, readonly string[]> = {
  person: ['person.familyName', 'person.givenName', 'person.familyKana', 'person.givenKana', 'person.birth', 'person.gender', 'person.nationality', 'person.visa'],
  contact: ['person.postal', 'person.address', 'person.phone', 'person.email', 'person.station', 'person.contact', 'partTime.commute'],
  photo: ['person.photo'],
  schools: ['schools', 'history'],
  jobs: ['jobs', 'history'],
  licenses: ['licenses', 'skills'],
  texts: ['motivation', 'selfPR', 'wishes', 'partTime.days'],
  career: ['career'],
  cover: ['cover'],
  preview: ['docDate', 'pages'],
}

/** The step a field is edited in, for error flags and "fix this" links. */
export function stepOf(field: string, steps: readonly StepKey[]): StepKey | undefined {
  return steps.find((s) => PREFIXES[s].some((p) => field === p || field.startsWith(`${p}.`) || field.startsWith(p)))
}
