/** Localised title, description and social cards for one page. */
export function usePageSeo(key: string) {
  const { t, locale } = useI18n()
  const title = computed(() => t(`seo.${key}.title`))
  const description = computed(() => t(`seo.${key}.desc`))
  const image = `${useRuntimeConfig().public.siteUrl}/og.png`
  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    ogSiteName: 'Rirekisho Maker',
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: 'Rirekisho Maker – 履歴書メーカー',
    ogLocale: computed(() => t('seo.ogLocale')),
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
  })
  return { title, description, locale }
}
