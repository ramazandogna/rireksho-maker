<script setup lang="ts">
import { BaseSkeleton } from 'rei-kit'
import type { DocKind } from '~/lib/model'
import { DOCS } from '~/lib/docs'

/** Shared shell of the three document pages: SEO head, H1, wizard. */
const props = defineProps<{ kind: DocKind }>()
const { t } = useI18n()
const localePath = useLocalePath()
const { title } = usePageSeo(props.kind)
const SITE_URL = useRuntimeConfig().public.siteUrl
const doc = DOCS.find((d) => d.kind === props.kind)!

useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Rirekisho Maker', item: `${SITE_URL}${localePath('/')}`.replace(/\/$/, '') },
          { '@type': 'ListItem', position: 2, name: title.value, item: `${SITE_URL}${localePath(doc.path)}` },
        ],
      }),
    },
  ],
}))
</script>

<template>
  <div class="shell py-8 sm:py-10">
    <nav :aria-label="t('nav.breadcrumb')" class="text-sm text-ink-soft">
      <NuxtLink :to="localePath('/')" class="hover:text-primary">Rirekisho Maker</NuxtLink>
      <span aria-hidden="true"> / </span>
      <span aria-current="page">{{ t(`doc.${kind}.name`) }}</span>
    </nav>
    <h1 class="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
      <span lang="ja">{{ doc.ja }}</span>
      <span v-if="t(`doc.${kind}.h1`) !== doc.ja" class="ms-2 text-lg font-medium text-ink-soft sm:text-xl">{{ t(`doc.${kind}.h1`) }}</span>
    </h1>
    <p class="mt-2 max-w-2xl text-ink-soft">{{ t(`doc.${kind}.lead`) }}</p>
    <div class="mt-6">
      <slot name="before" />
    </div>
    <div class="mt-6">
      <ClientOnly>
        <DocWizard :kind="kind" />
        <template #fallback>
          <div class="space-y-4" aria-hidden="true">
            <BaseSkeleton width="100%" height="2.5rem" />
            <BaseSkeleton width="100%" height="16rem" />
          </div>
        </template>
      </ClientOnly>
    </div>
  </div>
</template>
