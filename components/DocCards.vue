<script setup lang="ts">
import { BaseCard } from 'rei-kit'
import type { DocKind } from '~/lib/model'
import { DOCS } from '~/lib/docs'

const props = defineProps<{ exclude?: DocKind; headingLevel?: 'h2' | 'h3' }>()
const { t } = useI18n()
const localePath = useLocalePath()
const items = computed(() => DOCS.filter((d) => d.kind !== props.exclude))
</script>

<template>
  <ul class="grid gap-4" :class="items.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'">
    <li v-for="d in items" :key="d.kind">
      <NuxtLink :to="localePath(d.path)" class="group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <BaseCard interactive padding="md" class="h-full transition-transform duration-200 group-hover:-translate-y-0.5">
          <div class="flex gap-4">
            <div class="w-16 shrink-0"><DocThumb :kind="d.kind" variant="jis" /></div>
            <div class="min-w-0">
              <component :is="headingLevel ?? 'h2'" class="text-lg font-semibold text-ink">
                <span lang="ja">{{ d.ja }}</span>
              </component>
              <p v-if="t(`doc.${d.kind}.name`) !== d.ja" class="text-sm font-medium text-primary">{{ t(`doc.${d.kind}.name`) }}</p>
              <p class="mt-1 text-sm text-ink-soft">{{ t(`doc.${d.kind}.desc`) }}</p>
            </div>
          </div>
        </BaseCard>
      </NuxtLink>
    </li>
  </ul>
</template>
