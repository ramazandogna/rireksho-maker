<script setup lang="ts">
import { BaseButton } from 'rei-kit'
import { BaseAccordion } from 'rei-kit/web'
import { FileCheck2, Languages, ShieldCheck } from 'lucide-vue-next'

const { t } = useI18n()
const localePath = useLocalePath()
const { title, description, locale } = usePageSeo('home')
const SITE_URL = useRuntimeConfig().public.siteUrl

const FAQ = ['what', 'free', 'privacy', 'photo', 'era', 'language'] as const
const faqItems = computed(() => FAQ.map((k) => ({ key: k, title: t(`faq.${k}.q`) })))
const HOW = ['pick', 'fill', 'download'] as const
const FEATURES = [
  { key: 'standard', icon: FileCheck2 },
  { key: 'fits', icon: Languages },
  { key: 'private', icon: ShieldCheck },
] as const

useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'Rirekisho Maker',
            alternateName: '履歴書メーカー',
            url: `${SITE_URL}${localePath('/') === '/' ? '' : localePath('/')}`,
            description: description.value,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Any',
            inLanguage: locale.value,
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
            author: { '@type': 'Person', name: 'Ramazan Dogan', url: 'https://github.com/ramazandogna' },
          },
          {
            '@type': 'FAQPage',
            mainEntity: FAQ.map((k) => ({
              '@type': 'Question',
              name: t(`faq.${k}.q`),
              acceptedAnswer: { '@type': 'Answer', text: t(`faq.${k}.a`) },
            })),
          },
          {
            '@type': 'HowTo',
            name: title.value,
            totalTime: 'PT15M',
            step: HOW.map((k, i) => ({ '@type': 'HowToStep', position: i + 1, name: t(`how.${k}.title`), text: t(`how.${k}.text`) })),
          },
        ],
      }),
    },
  ],
}))
</script>

<template>
  <div>
    <section class="shell pb-10 pt-12 sm:pt-16">
      <p class="text-sm font-medium text-primary" lang="ja">履歴書・職務経歴書・送付状</p>
      <h1 class="mt-2 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">{{ t('home.h1') }}</h1>
      <p class="mt-4 max-w-2xl text-lg text-ink-soft">{{ t('home.lead') }}</p>
      <div class="mt-6 flex flex-wrap gap-3">
        <BaseButton as="router-link" :to="localePath('/rirekisho')" size="lg">{{ t('home.cta') }}</BaseButton>
        <BaseButton as="router-link" :to="localePath('/shokumu-keirekisho')" size="lg" variant="secondary">{{ t('doc.shokumu.name') }}</BaseButton>
      </div>
    </section>

    <section class="shell pb-12" aria-labelledby="docs-h">
      <h2 id="docs-h" class="sr-only">{{ t('home.docs') }}</h2>
      <DocCards heading-level="h3" />
    </section>

    <section class="bg-muted/60 py-12" aria-labelledby="how-h">
      <div class="shell">
        <h2 id="how-h" class="text-2xl font-semibold text-ink">{{ t('how.title') }}</h2>
        <ol class="mt-6 grid gap-4 sm:grid-cols-3">
          <li v-for="(k, i) in HOW" :key="k" class="surface rounded-card p-5">
            <span class="grid size-8 place-items-center rounded-full bg-primary text-sm font-bold text-on-primary">{{ i + 1 }}</span>
            <h3 class="mt-3 font-semibold text-ink">{{ t(`how.${k}.title`) }}</h3>
            <p class="mt-1 text-sm text-ink-soft">{{ t(`how.${k}.text`) }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="shell py-12" aria-labelledby="feat-h">
      <h2 id="feat-h" class="text-2xl font-semibold text-ink">{{ t('feat.title') }}</h2>
      <ul class="mt-6 grid gap-6 sm:grid-cols-3">
        <li v-for="f in FEATURES" :key="f.key" class="flex gap-3">
          <component :is="f.icon" class="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h3 class="font-semibold text-ink">{{ t(`feat.${f.key}.title`) }}</h3>
            <p class="mt-1 text-sm text-ink-soft">{{ t(`feat.${f.key}.text`) }}</p>
          </div>
        </li>
      </ul>
    </section>

    <section class="shell pb-16" aria-labelledby="faq-h">
      <h2 id="faq-h" class="text-2xl font-semibold text-ink">{{ t('faq.title') }}</h2>
      <div class="mt-4 max-w-3xl">
        <BaseAccordion :items="faqItems" :heading-level="3" multiple>
          <template #default="{ item }">
            <p class="text-ink-soft">{{ t(`faq.${item.key}.a`) }}</p>
          </template>
        </BaseAccordion>
      </div>
    </section>
  </div>
</template>
