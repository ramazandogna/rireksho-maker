import type { DocKind } from './model'

/** Document routes (without locale prefix), in landing-page order. */
export const DOCS: readonly { kind: DocKind; path: string; ja: string }[] = [
  { kind: 'rirekisho', path: '/rirekisho', ja: '履歴書' },
  { kind: 'shokumu', path: '/shokumu-keirekisho', ja: '職務経歴書' },
  { kind: 'soufujo', path: '/soufujo', ja: '送付状' },
]
