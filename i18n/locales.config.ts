/** Single source for locales: used by nuxt.config, the switcher, sitemap and hreflang. */
export const LOCALES = [
  { code: 'en', language: 'en-US', name: 'English' },
  { code: 'ja', language: 'ja-JP', name: '日本語' },
  { code: 'ko', language: 'ko-KR', name: '한국어' },
  { code: 'zh', language: 'zh-CN', name: '中文' },
  { code: 'tr', language: 'tr-TR', name: 'Türkçe' },
  { code: 'mn', language: 'mn-MN', name: 'Монгол' },
  { code: 'ne', language: 'ne-NP', name: 'नेपाली' },
  { code: 'hi', language: 'hi-IN', name: 'हिन्दी' },
  { code: 'fr', language: 'fr-FR', name: 'Français' },
  { code: 'it', language: 'it-IT', name: 'Italiano' },
] as const

export type LocaleCode = (typeof LOCALES)[number]['code']

export const SITE_URL = (process.env.NUXT_PUBLIC_SITE_URL || 'https://rirekisho-maker.vercel.app').replace(/\/$/, '')

/** Public, indexable document pages (without locale prefix). */
export const PAGES = ['/', '/rirekisho', '/shokumu-keirekisho', '/soufujo'] as const
