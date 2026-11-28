import tailwindcss from '@tailwindcss/vite'
import { LOCALES, SITE_URL } from './i18n/locales.config'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: true,

  modules: ['@nuxtjs/i18n'],

  css: ['~/assets/css/main.css'],

  components: [{ path: '~/components', pathPrefix: false }],

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: { include: ['pdf-lib', '@pdf-lib/fontkit', 'zod'] },
  },

  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
      // Google OAuth client id for Drive appDataFolder sync. Empty = feature hidden.
      googleClientId: '',
    },
  },

  app: {
    head: {
      htmlAttrs: { 'data-palette': 'rose-pine' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#286983', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#191724', media: '(prefers-color-scheme: dark)' },
        { name: 'format-detection', content: 'telephone=no' },
        // Google Search Console ownership (needed for OAuth app verification).
        ...(process.env.GOOGLE_SITE_VERIFICATION ? [{ name: 'google-site-verification', content: process.env.GOOGLE_SITE_VERIFICATION }] : []),
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      script: [
        {
          // Set dark mode before first paint so prerendered HTML does not flash.
          innerHTML:
            "try{var t=localStorage.getItem('theme');if(t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
          tagPosition: 'head',
        },
      ],
    },
  },

  i18n: {
    baseUrl: SITE_URL,
    strategy: 'prefix_except_default',
    defaultLocale: 'en',
    locales: LOCALES.map((l) => ({ code: l.code, language: l.language, name: l.name, file: `${l.code}.json`, dir: 'ltr' as const })),
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'rm_locale',
      redirectOn: 'root',
      fallbackLocale: 'en',
      alwaysRedirect: false,
    },
  },

  nitro: {
    preset: 'static',
    prerender: {
      crawlLinks: true,
      routes: ['/'],
      failOnError: true,
    },
  },

  experimental: {
    payloadExtraction: false,
  },

  typescript: { strict: true },
})
