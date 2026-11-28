<script setup lang="ts">
import type { DocKind } from '~/lib/model'

defineProps<{ current: DocKind }>()
const { t } = useI18n()
</script>

<template>
  <section class="space-y-3 rounded-card bg-muted p-5" aria-labelledby="next-docs-h">
    <h2 id="next-docs-h" class="text-lg font-semibold text-ink">{{ t('next.title') }}</h2>
    <p class="text-sm text-ink-soft">{{ t('next.desc') }}</p>
    <DocCards :exclude="current" heading-level="h3" />
  </section>
</template>
